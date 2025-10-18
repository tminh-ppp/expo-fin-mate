// Markdown styling configuration for chat messages
export const createMarkdownStyles = (isUser: boolean) => ({
  body: {
    color: isUser ? '#ffffff' : '#374151',
  },
  heading1: {
    color: isUser ? '#ffffff' : '#1F2937',
    fontSize: 18,
    fontWeight: 'bold' as const,
    marginTop: 8,
    marginBottom: 4,
  },
  heading2: {
    color: isUser ? '#ffffff' : '#1F2937',
    fontSize: 16,
    fontWeight: 'bold' as const,
    marginTop: 6,
    marginBottom: 3,
  },
  heading3: {
    color: isUser ? '#ffffff' : '#1F2937',
    fontSize: 15,
    fontWeight: 'bold' as const,
    marginTop: 4,
    marginBottom: 2,
  },
  strong: {
    color: isUser ? '#ffffff' : '#1F2937',
    fontWeight: 'bold' as const,
  },
  em: {
    color: isUser ? '#ffffff' : '#374151',
    fontStyle: 'italic' as const,
  },
  code_inline: {
    backgroundColor: isUser ? 'rgba(255,255,255,0.2)' : '#F3F4F6',
    color: isUser ? '#ffffff' : '#374151',
    fontSize: 13,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  code_block: {
    backgroundColor: isUser ? 'rgba(255,255,255,0.1)' : '#F3F4F6',
    color: isUser ? '#ffffff' : '#374151',
    fontSize: 13,
    padding: 8,
    borderRadius: 6,
    marginVertical: 4,
  },
  link: {
    color: isUser ? '#E5E7EB' : '#8B6CF6',
    textDecorationLine: 'underline' as const,
  },
  list_item: {
    marginVertical: 2,
  },
  bullet_list: {
    marginVertical: 4,
  },
  ordered_list: {
    marginVertical: 4,
  },
  blockquote: {
    backgroundColor: isUser ? 'rgba(255,255,255,0.1)' : '#F3F4F6',
    borderLeftColor: isUser ? '#E5E7EB' : '#8B6CF6',
    borderLeftWidth: 4,
    paddingLeft: 12,
    paddingVertical: 4,
    marginVertical: 4,
  },
});
