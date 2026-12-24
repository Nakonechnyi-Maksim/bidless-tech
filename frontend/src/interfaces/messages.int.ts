export interface Message {
  id: number;
  content: string;
  replyToId: number | null;
  authorLogin: string;
  fromTopic: boolean;
  attachments: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ListMessagesParams {
  fromTopic?: boolean;
  topicId?: number;
}
