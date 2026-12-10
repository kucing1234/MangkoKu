export type Database = {
  public: {
    Tables: {
      missions: {
        Row: {
          created_at: string;
          id: string;
          reward_points: number;
          status: "pending" | "completed";
          title: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          reward_points?: number;
          status?: "pending" | "completed";
          title: string;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          reward_points?: number;
          status?: "pending" | "completed";
          title?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
