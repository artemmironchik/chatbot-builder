export type BillingAccountRow = {
  owner_id: string;
  customer_id: string;
  subscription_id: string | null;
  plan: "free" | "starter" | "pro";
  status: string;
  period_end: string | null;
  cancel_at_period_end: boolean;
};
export type AnswerFeedbackRow = {
  id: string;
  bot_id: string;
  owner_id: string;
  question: string;
  answer: string;
  helpful: boolean;
  created_at: string;
  reviewed_at: string | null;
  review_note: string;
};
export type BotRow = {
  deletion_started_at: string | null;
  instructions: string;
  suggested_questions: string[];
  created_at: string;
  description: string;
  greeting: string;
  id: string;
  is_public: boolean;
  name: string;
  owner_id: string;
  theme_color: string;
  updated_at: string;
};

export type DocumentRow = {
  bot_id: string;
  byte_size: number;
  chunk_count: number;
  created_at: string;
  id: string;
  mime_type: string;
  original_name: string;
  owner_id: string;
  processing_error: string | null;
  processing_started_at: string | null;
  status: "queued" | "processing" | "ready" | "failed";
  storage_path: string;
  source_provider: "upload" | "google_drive";
  external_file_id: string | null;
};

type Table<Row, Insert, Update> = {
  Insert: Insert;
  Relationships: [];
  Row: Row;
  Update: Update;
};

export type Database = {
  public: {
    CompositeTypes: Record<never, never>;
    Enums: Record<never, never>;
    Functions: {
      prepare_bot_deletion: {
        Args: { p_bot_id: string; p_name: string };
        Returns: string[];
      };
      finish_bot_deletion: { Args: { p_bot_id: string }; Returns: boolean };
      bot_voice_enabled: { Args: { p_bot_id: string }; Returns: boolean };
      consume_bot_voice: { Args: { p_bot_id: string }; Returns: boolean };
      rate_bot_answer: {
        Args: {
          p_bot_id: string;
          p_id: string;
          p_question: string;
          p_answer: string;
          p_helpful: boolean;
        };
        Returns: boolean;
      };
      consume_bot_question: {
        Args: { p_bot_id: string };
        Returns: boolean;
      };
      create_bot: {
        Args: { p_name: string };
        Returns: BotRow;
      };
      search_bot_knowledge: {
        Args: {
          p_bot_id: string;
          p_match_count?: number;
          p_query_embedding: number[];
        };
        Returns: {
          content: string;
          document_id: string;
          similarity: number;
          source_name: string;
        }[];
      };
    };
    Tables: {
      billing_accounts: Table<
        BillingAccountRow,
        BillingAccountRow,
        Partial<BillingAccountRow>
      >;
      answer_feedback: Table<
        AnswerFeedbackRow,
        never,
        Partial<Pick<AnswerFeedbackRow, "reviewed_at" | "review_note">>
      >;
      bots: Table<
        BotRow,
        Omit<
          BotRow,
          "created_at" | "id" | "updated_at" | "deletion_started_at"
        > & {
          id?: string;
        },
        Partial<
          Omit<BotRow, "created_at" | "id" | "owner_id" | "deletion_started_at">
        >
      >;
      documents: Table<
        DocumentRow,
        Omit<
          DocumentRow,
          | "created_at"
          | "id"
          | "processing_started_at"
          | "source_provider"
          | "external_file_id"
        > & {
          id?: string;
          processing_started_at?: string | null;
          source_provider?: DocumentRow["source_provider"];
          external_file_id?: string | null;
        },
        Partial<Omit<DocumentRow, "created_at" | "id" | "owner_id">>
      >;
      knowledge_chunks: Table<
        {
          bot_id: string;
          chunk_index: number;
          content: string;
          created_at: string;
          document_id: string;
          embedding: number[];
          id: string;
          owner_id: string;
        },
        {
          bot_id: string;
          chunk_index: number;
          content: string;
          document_id: string;
          embedding: number[];
          owner_id: string;
        },
        never
      >;
      monthly_usage: Table<
        { owner_id: string; period_start: string; question_count: number },
        never,
        never
      >;
      google_drive_connections: Table<
        {
          owner_id: string;
          encrypted_refresh_token: string;
          created_at: string;
          updated_at: string;
        },
        {
          owner_id: string;
          encrypted_refresh_token: string;
          updated_at?: string;
        },
        { encrypted_refresh_token?: string; updated_at?: string }
      >;
    };
    Views: Record<never, never>;
  };
};
