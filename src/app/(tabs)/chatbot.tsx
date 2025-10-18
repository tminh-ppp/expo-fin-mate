import {
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  Alert,
} from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import AppHeader from '@/components/common/AppHeader';
import MaskedView from '@react-native-masked-view/masked-view';
import { Send2, GalleryAdd } from 'iconsax-react-native';
import clsx from 'clsx';
import { LinearGradient } from 'expo-linear-gradient';
import { chatApi, ChatRequest } from '@/services/chat-api';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import Markdown from 'react-native-markdown-display';
import { createMarkdownStyles } from '@/constants/markdown-styles';

type Props = {};

type Message = {
  id: string;
  role: 'user' | 'assistant';
  type?: 'text' | 'image';
  content: string;
  time?: string;
  suggestion?: string;
};

// Utility function to detect markdown content
const isMarkdown = (content: string): boolean => {
  const markdownPatterns = [
    /#{1,6}\s+/, // Headers
    /\*\*.*?\*\*/, // Bold
    /\*.*?\*/, // Italic
    /`.*?`/, // Inline code
    /```[\s\S]*?```/, // Code blocks
    /\[.*?\]\(.*?\)/, // Links
    /^\s*[-*+]\s+/m, // Lists
    /^\s*\d+\.\s+/m, // Numbered lists
    /^>\s+/m, // Blockquotes
    /^\s*\|.*\|.*\|/m, // Tables
  ];

  return markdownPatterns.some(pattern => pattern.test(content));
};

// Markdown wrapper component with Tailwind styling
const MarkdownWrapper: React.FC<{
  content: string;
  isUser: boolean;
}> = ({ content, isUser }) => {
  const containerClass = clsx(
    'text-sm leading-5',
    isUser ? 'text-white' : 'text-gray-700'
  );

  return (
    <View className={containerClass}>
      <Markdown style={createMarkdownStyles(isUser)}>{content}</Markdown>
    </View>
  );
};

const ChatBubble: React.FC<{ msg: Message }> = ({ msg }) => {
  const isUser = msg.role === 'user';
  const bubbleClass = clsx(
    'max-w-[78%] px-3 py-2 rounded-2xl',
    isUser ? 'bg-[#0F9754] rounded-tr-sm' : 'bg-white rounded-tl-sm'
  );
  const textClass = clsx('text-sm', isUser ? 'text-white' : 'text-primary');
  const isMarkdownContent = !isUser && isMarkdown(msg.content);

  return (
    <View className={clsx('w-full mt-3', isUser ? 'items-end' : 'items-start')}>
      {msg.type === 'image' ? (
        <Image
          source={{ uri: msg.content }}
          className='w-64 h-40 rounded-2xl'
          resizeMode='cover'
        />
      ) : (
        <View className={bubbleClass}>
          {isMarkdownContent ? (
            <MarkdownWrapper content={msg.content} isUser={isUser} />
          ) : (
            <Text className={textClass}>{msg.content}</Text>
          )}
          {msg.suggestion && !isUser && (
            <View className='mt-2 p-2 bg-[#F3F4F6] rounded-lg'>
              <Text className='text-xs text-[#6B7280] font-medium mb-1'>
                💡 Gợi ý:
              </Text>
              <Text className='text-xs text-[#374151]'>{msg.suggestion}</Text>
            </View>
          )}
        </View>
      )}
      {msg.time && (
        <Text className='text-[10px] text-secondary mt-1'>{msg.time}</Text>
      )}
    </View>
  );
};

const ChatbotScreen = (props: Props) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuthStore();

  const [sessionId, setSessionId] = useState(user?.chatSessionId);

  console.log(user?.fullName);

  useEffect(() => {
    if (user) {
      setSessionId(user?.chatSessionId);
    }
  }, [user]);

  const scrollRef = useRef<ScrollView>(null);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);

  // Fixed user ID as requested
  const USER_ID = user?.chatUserId || '';

  // Load chat history by sessionId
  useEffect(() => {
    if (!sessionId) return;
    const loadHistory = async () => {
      setIsHistoryLoading(true);
      try {
        const raw = await chatApi.getHistory(sessionId, 50);
        const records = raw?.messages || raw || [];

        const toTime = (d: any) => {
          const dt = d ? new Date(d) : new Date();
          return `${dt.getHours()}:${dt.getMinutes().toString().padStart(2, '0')}`;
        };

        const normalized: Message[] = (records || [])
          .map((m: any) => {
            const roleValue = m?.role || m?.sender || m?.from;
            const contentValue =
              m?.content ?? m?.text ?? m?.message ?? m?.answer ?? m?.query;
            if (!contentValue) return null;
            return {
              id: m?.id?.toString?.() || Math.random().toString(),
              role: roleValue === 'user' ? 'user' : 'assistant',
              content: String(contentValue),
              time: toTime(m?.created_at || m?.timestamp || m?.time),
              suggestion: m?.suggestion,
            } as Message;
          })
          .filter(Boolean) as Message[];

        if (normalized.length > 0) {
          setMessages(normalized);
          setTimeout(
            () => scrollRef.current?.scrollToEnd({ animated: false }),
            0
          );
        }
      } catch (e) {
        console.warn('Failed to load chat history by session', e);
      } finally {
        setIsHistoryLoading(false);
      }
    };
    loadHistory();
  }, [sessionId]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const now = new Date();
    const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
    const userMessage: Message = {
      id: Math.random().toString(),
      role: 'user',
      content: input,
      time,
    };

    // Add user message immediately
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const requestData: ChatRequest = {
        user_id: USER_ID,
        session_id: sessionId || '',
        query: input,
        suggestion: true,
      };

      const response = await chatApi.sendMessage(requestData);

      // Update session ID from response
      setSessionId(response.session_id);

      const assistantMessage: Message = {
        id: Math.random().toString(),
        role: 'assistant',
        content: response.answer,
        suggestion: response.suggestion,
        time,
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat API Error:', error);
      Alert.alert('Lỗi', 'Không thể gửi tin nhắn. Vui lòng thử lại sau.', [
        { text: 'OK' },
      ]);

      // Add error message
      const errorMessage: Message = {
        id: Math.random().toString(),
        role: 'assistant',
        content: 'Xin lỗi, tôi gặp sự cố kỹ thuật. Vui lòng thử lại sau.',
        time,
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  const addFakeImage = () => {
    const now = new Date();
    const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
    setMessages(prev => [
      ...prev,
      {
        id: Math.random().toString(),
        role: 'assistant',
        type: 'image',
        content:
          'https://images.unsplash.com/photo-1670272509181-43dae1d54faa?q=80&w=1200&auto=format&fit=crop',
        time,
      },
    ]);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 0);
  };

  return (
    <View className='flex-1 px-5 bg-neutral'>
      <SafeAreaView
        className='flex-1'
        style={{ paddingTop: StatusBar.currentHeight }}
      >
        <AppHeader title='Chat với Finny' />
        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          onContentSizeChange={() =>
            scrollRef.current?.scrollToEnd({ animated: true })
          }
          showsVerticalScrollIndicator={false}
        >
          {messages.length === 0 ? (
            <View className='flex-1 items-center pt-20 justify-center'>
              <MaskedView
                maskElement={
                  <Text
                    style={{
                      fontSize: 25,
                      fontWeight: 'bold',
                      textAlign: 'center',
                    }}
                  >
                    Xin chào {user?.fullName}!
                  </Text>
                }
              >
                <LinearGradient
                  colors={['#EC6FFF', '#0F9754']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text
                    style={{
                      fontSize: 25,
                      fontWeight: 'bold',
                      opacity: 0,
                    }}
                  >
                    Xin chào {user?.fullName}!
                  </Text>
                </LinearGradient>
              </MaskedView>
              {isHistoryLoading && (
                <View className='mt-4'>
                  <ActivityIndicator size='small' color='#8B6CF6' />
                </View>
              )}
            </View>
          ) : (
            <>
              {messages.map(m => (
                <ChatBubble key={m.id} msg={m} />
              ))}
              {isLoading && (
                <View className='w-full mt-3 items-start'>
                  <View className='bg-white rounded-2xl rounded-tl-sm px-3 py-2 max-w-[78%]'>
                    <View className='flex-row items-center'>
                      <ActivityIndicator size='small' color='#8B6CF6' />
                      <Text className='text-sm text-primary ml-2'>
                        Finny đang suy nghĩ...
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </>
          )}
        </ScrollView>

        {/* Composer */}
        <View className='mb-28'>
          <View className='rounded-2xl p-4 border border-[#919EAB52]'>
            <TextInput
              placeholder='Hỏi Finny...'
              value={input}
              onChangeText={setInput}
              className='h-10 px-3 rounded-xl text-primary'
              editable={!isLoading}
              onSubmitEditing={sendMessage}
            />
            <View className='flex-row justify-end mt-3'>
              {/*<TouchableOpacity*/}
              {/*  onPress={addFakeImage}*/}
              {/*  className='flex-row items-center'*/}
              {/*  disabled={isLoading}*/}
              {/*>*/}
              {/*  <GalleryAdd*/}
              {/*    size={18}*/}
              {/*    color={isLoading ? '#D1D5DB' : '#6B7280'}*/}
              {/*  />*/}
              {/*  <Text*/}
              {/*    className={`text-sm ml-2 ${isLoading ? 'text-[#D1D5DB]' : 'text-secondary'}`}*/}
              {/*  >*/}
              {/*    Thêm ảnh*/}
              {/*  </Text>*/}
              {/*</TouchableOpacity>*/}
              <TouchableOpacity
                onPress={sendMessage}
                activeOpacity={0.8}
                disabled={isLoading || !input.trim()}
              >
                <View
                  className={`px-4 py-2 rounded-xl flex-row items-center ${
                    isLoading || !input.trim() ? 'bg-[#D1D5DB]' : 'bg-[#1F2937]'
                  }`}
                >
                  {isLoading ? (
                    <ActivityIndicator size='small' color='#fff' />
                  ) : (
                    <>
                      <Text className='text-white mr-2'>Gửi</Text>
                      <Send2 size={16} color='#fff' />
                    </>
                  )}
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
};

export default ChatbotScreen;
