export interface MessageAuthor {
  id: number;
  login: string;
  name: string;
}

export interface Message {
  id: number;
  content: string;
  replyToId: number | null;
  authorId: number;
  author?: MessageAuthor;
  fromTopic: boolean;
  attachments: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ListMessagesParams {
  fromTopic?: boolean;
  topicId?: number;
}
