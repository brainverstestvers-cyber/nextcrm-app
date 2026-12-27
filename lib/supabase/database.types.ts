export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      account: {
        Row: {
          accessToken: string | null
          accessTokenExpiresAt: string | null
          accountId: string
          createdAt: string
          id: string
          idToken: string | null
          password: string | null
          providerId: string
          refreshToken: string | null
          refreshTokenExpiresAt: string | null
          scope: string | null
          updatedAt: string
          userId: string
        }
        ComputedFields: never
        Insert: {
          accessToken?: string | null
          accessTokenExpiresAt?: string | null
          accountId: string
          createdAt?: string
          id: string
          idToken?: string | null
          password?: string | null
          providerId: string
          refreshToken?: string | null
          refreshTokenExpiresAt?: string | null
          scope?: string | null
          updatedAt: string
          userId: string
        }
        Update: {
          accessToken?: string | null
          accessTokenExpiresAt?: string | null
          accountId?: string
          createdAt?: string
          id?: string
          idToken?: string | null
          password?: string | null
          providerId?: string
          refreshToken?: string | null
          refreshTokenExpiresAt?: string | null
          scope?: string | null
          updatedAt?: string
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      AccountWatchers: {
        Row: {
          account_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          user_id: string
        }
        Update: {
          account_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "AccountWatchers_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "crm_Accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "AccountWatchers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      ApiKeys: {
        Row: {
          createdAt: string
          encryptedKey: string
          id: string
          provider: Database["public"]["Enums"]["ApiKeyProvider"]
          scope: Database["public"]["Enums"]["ApiKeyScope"]
          updatedAt: string
          userId: string | null
        }
        ComputedFields: never
        Insert: {
          createdAt?: string
          encryptedKey: string
          id: string
          provider: Database["public"]["Enums"]["ApiKeyProvider"]
          scope: Database["public"]["Enums"]["ApiKeyScope"]
          updatedAt: string
          userId?: string | null
        }
        Update: {
          createdAt?: string
          encryptedKey?: string
          id?: string
          provider?: Database["public"]["Enums"]["ApiKeyProvider"]
          scope?: Database["public"]["Enums"]["ApiKeyScope"]
          updatedAt?: string
          userId?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ApiKeys_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      ApiToken: {
        Row: {
          createdAt: string
          expiresAt: string | null
          id: string
          lastUsedAt: string | null
          name: string
          revokedAt: string | null
          tokenHash: string
          tokenPrefix: string
          userId: string
        }
        ComputedFields: never
        Insert: {
          createdAt?: string
          expiresAt?: string | null
          id: string
          lastUsedAt?: string | null
          name: string
          revokedAt?: string | null
          tokenHash: string
          tokenPrefix: string
          userId: string
        }
        Update: {
          createdAt?: string
          expiresAt?: string | null
          id?: string
          lastUsedAt?: string | null
          name?: string
          revokedAt?: string | null
          tokenHash?: string
          tokenPrefix?: string
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "ApiToken_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      Boards: {
        Row: {
          __v: number
          createdAt: string | null
          createdBy: string | null
          deletedAt: string | null
          deletedBy: string | null
          description: string
          favourite: boolean | null
          favouritePosition: number | null
          icon: string | null
          id: string
          position: number | null
          sharedWith: string[] | null
          title: string
          updatedAt: string | null
          updatedBy: string | null
          user: string
          visibility: string | null
        }
        ComputedFields: never
        Insert: {
          __v: number
          createdAt?: string | null
          createdBy?: string | null
          deletedAt?: string | null
          deletedBy?: string | null
          description: string
          favourite?: boolean | null
          favouritePosition?: number | null
          icon?: string | null
          id: string
          position?: number | null
          sharedWith?: string[] | null
          title: string
          updatedAt?: string | null
          updatedBy?: string | null
          user: string
          visibility?: string | null
        }
        Update: {
          __v?: number
          createdAt?: string | null
          createdBy?: string | null
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string
          favourite?: boolean | null
          favouritePosition?: number | null
          icon?: string | null
          id?: string
          position?: number | null
          sharedWith?: string[] | null
          title?: string
          updatedAt?: string | null
          updatedBy?: string | null
          user?: string
          visibility?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "Boards_user_fkey"
            columns: ["user"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      BoardWatchers: {
        Row: {
          board_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          board_id: string
          user_id: string
        }
        Update: {
          board_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "BoardWatchers_board_id_fkey"
            columns: ["board_id"]
            isOneToOne: false
            referencedRelation: "Boards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "BoardWatchers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      CalendarConnection: {
        Row: {
          accessTokenEncrypted: string | null
          accountEmail: string
          createdAt: string
          id: string
          isActive: boolean
          lastSyncedAt: string | null
          lastSyncError: string | null
          provider: Database["public"]["Enums"]["CalendarProvider"]
          refreshTokenEncrypted: string
          scopeLevel: string
          syncToken: string | null
          tokenExpiresAt: string | null
          updatedAt: string
          userId: string
        }
        ComputedFields: never
        Insert: {
          accessTokenEncrypted?: string | null
          accountEmail: string
          createdAt?: string
          id: string
          isActive?: boolean
          lastSyncedAt?: string | null
          lastSyncError?: string | null
          provider: Database["public"]["Enums"]["CalendarProvider"]
          refreshTokenEncrypted: string
          scopeLevel?: string
          syncToken?: string | null
          tokenExpiresAt?: string | null
          updatedAt: string
          userId: string
        }
        Update: {
          accessTokenEncrypted?: string | null
          accountEmail?: string
          createdAt?: string
          id?: string
          isActive?: boolean
          lastSyncedAt?: string | null
          lastSyncError?: string | null
          provider?: Database["public"]["Enums"]["CalendarProvider"]
          refreshTokenEncrypted?: string
          scopeLevel?: string
          syncToken?: string | null
          tokenExpiresAt?: string | null
          updatedAt?: string
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "CalendarConnection_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      CampaignToTargetLists: {
        Row: {
          campaign_id: string
          target_list_id: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          target_list_id: string
        }
        Update: {
          campaign_id?: string
          target_list_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "CampaignToTargetLists_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "crm_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "CampaignToTargetLists_target_list_id_fkey"
            columns: ["target_list_id"]
            isOneToOne: false
            referencedRelation: "crm_TargetLists"
            referencedColumns: ["id"]
          },
        ]
      }
      ContactsToOpportunities: {
        Row: {
          contact_id: string
          opportunity_id: string
        }
        ComputedFields: never
        Insert: {
          contact_id: string
          opportunity_id: string
        }
        Update: {
          contact_id?: string
          opportunity_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ContactsToOpportunities_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_Contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ContactsToOpportunities_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "crm_Opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_AccountProducts: {
        Row: {
          __v: number
          accountId: string
          createdAt: string
          createdBy: string
          currency: string
          custom_price: number | null
          end_date: string | null
          id: string
          notes: string | null
          productId: string
          quantity: number
          renewal_date: string | null
          snapshot_rate: number | null
          start_date: string
          status: Database["public"]["Enums"]["crm_AccountProduct_Status"]
          updatedAt: string
          updatedBy: string | null
        }
        ComputedFields: never
        Insert: {
          __v?: number
          accountId: string
          createdAt?: string
          createdBy: string
          currency: string
          custom_price?: number | null
          end_date?: string | null
          id: string
          notes?: string | null
          productId: string
          quantity?: number
          renewal_date?: string | null
          snapshot_rate?: number | null
          start_date: string
          status?: Database["public"]["Enums"]["crm_AccountProduct_Status"]
          updatedAt: string
          updatedBy?: string | null
        }
        Update: {
          __v?: number
          accountId?: string
          createdAt?: string
          createdBy?: string
          currency?: string
          custom_price?: number | null
          end_date?: string | null
          id?: string
          notes?: string | null
          productId?: string
          quantity?: number
          renewal_date?: string | null
          snapshot_rate?: number | null
          start_date?: string
          status?: Database["public"]["Enums"]["crm_AccountProduct_Status"]
          updatedAt?: string
          updatedBy?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_AccountProducts_accountId_fkey"
            columns: ["accountId"]
            isOneToOne: false
            referencedRelation: "crm_Accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_AccountProducts_currency_fkey"
            columns: ["currency"]
            isOneToOne: false
            referencedRelation: "Currency"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "crm_AccountProducts_productId_fkey"
            columns: ["productId"]
            isOneToOne: false
            referencedRelation: "crm_Products"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_Accounts: {
        Row: {
          __v: number
          annual_revenue: string | null
          assigned_to: string | null
          billing_city: string | null
          billing_country: string | null
          billing_postal_code: string | null
          billing_state: string | null
          billing_street: string | null
          case_study_approved: boolean
          case_study_candidate: boolean
          company_id: string | null
          createdAt: string
          createdBy: string | null
          deletedAt: string | null
          deletedBy: string | null
          description: string | null
          email: string | null
          employees: string | null
          external_ref: string | null
          fax: string | null
          id: string
          industry: string | null
          member_of: string | null
          name: string
          office_phone: string | null
          partnerUserId: string | null
          pricelist_id: string | null
          shipping_city: string | null
          shipping_country: string | null
          shipping_postal_code: string | null
          shipping_state: string | null
          shipping_street: string | null
          status: string | null
          type: string | null
          updatedAt: string | null
          updatedBy: string | null
          vat: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          __v: number
          annual_revenue?: string | null
          assigned_to?: string | null
          billing_city?: string | null
          billing_country?: string | null
          billing_postal_code?: string | null
          billing_state?: string | null
          billing_street?: string | null
          case_study_approved?: boolean
          case_study_candidate?: boolean
          company_id?: string | null
          createdAt?: string
          createdBy?: string | null
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string | null
          email?: string | null
          employees?: string | null
          external_ref?: string | null
          fax?: string | null
          id: string
          industry?: string | null
          member_of?: string | null
          name: string
          office_phone?: string | null
          partnerUserId?: string | null
          pricelist_id?: string | null
          shipping_city?: string | null
          shipping_country?: string | null
          shipping_postal_code?: string | null
          shipping_state?: string | null
          shipping_street?: string | null
          status?: string | null
          type?: string | null
          updatedAt?: string | null
          updatedBy?: string | null
          vat?: string | null
          website?: string | null
        }
        Update: {
          __v?: number
          annual_revenue?: string | null
          assigned_to?: string | null
          billing_city?: string | null
          billing_country?: string | null
          billing_postal_code?: string | null
          billing_state?: string | null
          billing_street?: string | null
          case_study_approved?: boolean
          case_study_candidate?: boolean
          company_id?: string | null
          createdAt?: string
          createdBy?: string | null
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string | null
          email?: string | null
          employees?: string | null
          external_ref?: string | null
          fax?: string | null
          id?: string
          industry?: string | null
          member_of?: string | null
          name?: string
          office_phone?: string | null
          partnerUserId?: string | null
          pricelist_id?: string | null
          shipping_city?: string | null
          shipping_country?: string | null
          shipping_postal_code?: string | null
          shipping_state?: string | null
          shipping_street?: string | null
          status?: string | null
          type?: string | null
          updatedAt?: string | null
          updatedBy?: string | null
          vat?: string | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_Accounts_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Accounts_industry_fkey"
            columns: ["industry"]
            isOneToOne: false
            referencedRelation: "crm_Industry_Type"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Accounts_partnerUserId_fkey"
            columns: ["partnerUserId"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Accounts_pricelist_id_fkey"
            columns: ["pricelist_id"]
            isOneToOne: false
            referencedRelation: "crm_PriceLists"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_Accounts_Tasks: {
        Row: {
          __v: number
          account: string | null
          content: string | null
          createdAt: string | null
          createdBy: string | null
          dueDateAt: string | null
          id: string
          likes: number | null
          opportunity_id: string | null
          priority: string
          tags: Json | null
          taskStatus: Database["public"]["Enums"]["taskStatus"] | null
          title: string
          updatedAt: string | null
          updatedBy: string | null
          user: string | null
        }
        ComputedFields: never
        Insert: {
          __v: number
          account?: string | null
          content?: string | null
          createdAt?: string | null
          createdBy?: string | null
          dueDateAt?: string | null
          id: string
          likes?: number | null
          opportunity_id?: string | null
          priority: string
          tags?: Json | null
          taskStatus?: Database["public"]["Enums"]["taskStatus"] | null
          title: string
          updatedAt?: string | null
          updatedBy?: string | null
          user?: string | null
        }
        Update: {
          __v?: number
          account?: string | null
          content?: string | null
          createdAt?: string | null
          createdBy?: string | null
          dueDateAt?: string | null
          id?: string
          likes?: number | null
          opportunity_id?: string | null
          priority?: string
          tags?: Json | null
          taskStatus?: Database["public"]["Enums"]["taskStatus"] | null
          title?: string
          updatedAt?: string | null
          updatedBy?: string | null
          user?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_Accounts_Tasks_account_fkey"
            columns: ["account"]
            isOneToOne: false
            referencedRelation: "crm_Accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Accounts_Tasks_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "crm_Opportunities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Accounts_Tasks_user_fkey"
            columns: ["user"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_Activities: {
        Row: {
          createdAt: string
          createdBy: string | null
          date: string
          deletedAt: string | null
          deletedBy: string | null
          description: string | null
          duration: number | null
          id: string
          metadata: Json | null
          outcome: string | null
          status: Database["public"]["Enums"]["crm_Activity_Status"]
          title: string
          type: Database["public"]["Enums"]["crm_Activity_Type"]
          updatedAt: string | null
          updatedBy: string | null
        }
        ComputedFields: never
        Insert: {
          createdAt?: string
          createdBy?: string | null
          date: string
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string | null
          duration?: number | null
          id: string
          metadata?: Json | null
          outcome?: string | null
          status?: Database["public"]["Enums"]["crm_Activity_Status"]
          title: string
          type: Database["public"]["Enums"]["crm_Activity_Type"]
          updatedAt?: string | null
          updatedBy?: string | null
        }
        Update: {
          createdAt?: string
          createdBy?: string | null
          date?: string
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string | null
          duration?: number | null
          id?: string
          metadata?: Json | null
          outcome?: string | null
          status?: Database["public"]["Enums"]["crm_Activity_Status"]
          title?: string
          type?: Database["public"]["Enums"]["crm_Activity_Type"]
          updatedAt?: string | null
          updatedBy?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_Activities_createdBy_fkey"
            columns: ["createdBy"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Activities_updatedBy_fkey"
            columns: ["updatedBy"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_ActivityLinks: {
        Row: {
          activityId: string
          entityId: string
          entityType: string
          id: string
        }
        ComputedFields: never
        Insert: {
          activityId: string
          entityId: string
          entityType: string
          id: string
        }
        Update: {
          activityId?: string
          entityId?: string
          entityType?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_ActivityLinks_activityId_fkey"
            columns: ["activityId"]
            isOneToOne: false
            referencedRelation: "crm_Activities"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_AuditLog: {
        Row: {
          action: Database["public"]["Enums"]["crm_AuditLog_Action"]
          changes: Json | null
          createdAt: string
          entityId: string
          entityType: string
          id: string
          userId: string | null
        }
        ComputedFields: never
        Insert: {
          action: Database["public"]["Enums"]["crm_AuditLog_Action"]
          changes?: Json | null
          createdAt?: string
          entityId: string
          entityType: string
          id: string
          userId?: string | null
        }
        Update: {
          action?: Database["public"]["Enums"]["crm_AuditLog_Action"]
          changes?: Json | null
          createdAt?: string
          entityId?: string
          entityType?: string
          id?: string
          userId?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_AuditLog_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_CalendarEvents: {
        Row: {
          activityId: string
          attendeeEmails: NonNullable<Json>
          connectionId: string | null
          createdAt: string
          endAt: string | null
          externalId: string
          iCalUID: string | null
          id: string
          rawPayload: Json | null
          source: string
          startAt: string
          status: string
          updatedAt: string
        }
        ComputedFields: never
        Insert: {
          activityId: string
          attendeeEmails?: NonNullable<Json>
          connectionId?: string | null
          createdAt?: string
          endAt?: string | null
          externalId: string
          iCalUID?: string | null
          id: string
          rawPayload?: Json | null
          source: string
          startAt: string
          status?: string
          updatedAt: string
        }
        Update: {
          activityId?: string
          attendeeEmails?: NonNullable<Json>
          connectionId?: string | null
          createdAt?: string
          endAt?: string | null
          externalId?: string
          iCalUID?: string | null
          id?: string
          rawPayload?: Json | null
          source?: string
          startAt?: string
          status?: string
          updatedAt?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_CalendarEvents_activityId_fkey"
            columns: ["activityId"]
            isOneToOne: false
            referencedRelation: "crm_Activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_CalendarEvents_connectionId_fkey"
            columns: ["connectionId"]
            isOneToOne: false
            referencedRelation: "CalendarConnection"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_campaign_sends: {
        Row: {
          campaign_id: string
          clicked_at: string | null
          email: string
          error_message: string | null
          id: string
          opened_at: string | null
          resend_message_id: string | null
          sent_at: string | null
          status: string
          step_id: string
          target_id: string
          unsubscribe_token: string
          unsubscribed_at: string | null
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          clicked_at?: string | null
          email: string
          error_message?: string | null
          id: string
          opened_at?: string | null
          resend_message_id?: string | null
          sent_at?: string | null
          status?: string
          step_id: string
          target_id: string
          unsubscribe_token: string
          unsubscribed_at?: string | null
        }
        Update: {
          campaign_id?: string
          clicked_at?: string | null
          email?: string
          error_message?: string | null
          id?: string
          opened_at?: string | null
          resend_message_id?: string | null
          sent_at?: string | null
          status?: string
          step_id?: string
          target_id?: string
          unsubscribe_token?: string
          unsubscribed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_campaign_sends_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "crm_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_campaign_sends_step_id_fkey"
            columns: ["step_id"]
            isOneToOne: false
            referencedRelation: "crm_campaign_steps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_campaign_sends_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "crm_Targets"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_campaign_steps: {
        Row: {
          campaign_id: string
          delay_days: number
          id: string
          order: number
          scheduled_at: string | null
          send_to: string
          sent_at: string | null
          subject: string
          template_id: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          delay_days?: number
          id: string
          order: number
          scheduled_at?: string | null
          send_to?: string
          sent_at?: string | null
          subject: string
          template_id: string
        }
        Update: {
          campaign_id?: string
          delay_days?: number
          id?: string
          order?: number
          scheduled_at?: string | null
          send_to?: string
          sent_at?: string | null
          subject?: string
          template_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_campaign_steps_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "crm_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_campaign_steps_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "crm_campaign_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_campaign_templates: {
        Row: {
          content_html: string
          content_json: NonNullable<Json>
          created_by: string | null
          created_on: string | null
          deletedAt: string | null
          deletedBy: string | null
          description: string | null
          id: string
          name: string
          subject_default: string | null
          updatedAt: string | null
        }
        ComputedFields: never
        Insert: {
          content_html: string
          content_json: NonNullable<Json>
          created_by?: string | null
          created_on?: string | null
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string | null
          id: string
          name: string
          subject_default?: string | null
          updatedAt?: string | null
        }
        Update: {
          content_html?: string
          content_json?: NonNullable<Json>
          created_by?: string | null
          created_on?: string | null
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string | null
          id?: string
          name?: string
          subject_default?: string | null
          updatedAt?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_campaign_templates_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_campaigns: {
        Row: {
          __v: number
          created_by: string | null
          created_on: string | null
          deletedAt: string | null
          deletedBy: string | null
          description: string | null
          from_name: string | null
          id: string
          name: string
          reply_to: string | null
          scheduled_at: string | null
          sent_at: string | null
          status: string | null
          template_id: string | null
          updatedAt: string | null
        }
        ComputedFields: never
        Insert: {
          __v: number
          created_by?: string | null
          created_on?: string | null
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string | null
          from_name?: string | null
          id: string
          name: string
          reply_to?: string | null
          scheduled_at?: string | null
          sent_at?: string | null
          status?: string | null
          template_id?: string | null
          updatedAt?: string | null
        }
        Update: {
          __v?: number
          created_by?: string | null
          created_on?: string | null
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string | null
          from_name?: string | null
          id?: string
          name?: string
          reply_to?: string | null
          scheduled_at?: string | null
          sent_at?: string | null
          status?: string | null
          template_id?: string | null
          updatedAt?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_campaigns_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_campaigns_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "crm_campaign_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_Contact_Enrichment: {
        Row: {
          contactId: string
          createdAt: string
          error: string | null
          fields: string[] | null
          id: string
          result: Json | null
          status: Database["public"]["Enums"]["crm_Enrichment_Status"]
          triggeredBy: string | null
          updatedAt: string
        }
        ComputedFields: never
        Insert: {
          contactId: string
          createdAt?: string
          error?: string | null
          fields?: string[] | null
          id: string
          result?: Json | null
          status?: Database["public"]["Enums"]["crm_Enrichment_Status"]
          triggeredBy?: string | null
          updatedAt: string
        }
        Update: {
          contactId?: string
          createdAt?: string
          error?: string | null
          fields?: string[] | null
          id?: string
          result?: Json | null
          status?: Database["public"]["Enums"]["crm_Enrichment_Status"]
          triggeredBy?: string | null
          updatedAt?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_Contact_Enrichment_contactId_fkey"
            columns: ["contactId"]
            isOneToOne: false
            referencedRelation: "crm_Contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Contact_Enrichment_triggeredBy_fkey"
            columns: ["triggeredBy"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_Contact_Types: {
        Row: {
          __v: number
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          __v?: number
          id: string
          name: string
        }
        Update: {
          __v?: number
          id?: string
          name?: string
        }
        Relationships: []
      }
      crm_Contacts: {
        Row: {
          __v: number
          account: string | null
          accountsIDs: string | null
          assigned_to: string | null
          birthday: string | null
          contact_type_id: string | null
          cratedAt: string | null
          created_on: string | null
          createdBy: string | null
          deletedAt: string | null
          deletedBy: string | null
          description: string | null
          email: string | null
          first_name: string | null
          id: string
          last_activity: string | null
          last_activity_by: string | null
          last_name: string
          mobile_phone: string | null
          notes: string[] | null
          office_phone: string | null
          personal_email: string | null
          position: string | null
          social_facebook: string | null
          social_instagram: string | null
          social_linkedin: string | null
          social_skype: string | null
          social_tiktok: string | null
          social_twitter: string | null
          social_youtube: string | null
          status: boolean
          tags: string[] | null
          updatedAt: string | null
          updatedBy: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          __v?: number
          account?: string | null
          accountsIDs?: string | null
          assigned_to?: string | null
          birthday?: string | null
          contact_type_id?: string | null
          cratedAt?: string | null
          created_on?: string | null
          createdBy?: string | null
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string | null
          email?: string | null
          first_name?: string | null
          id: string
          last_activity?: string | null
          last_activity_by?: string | null
          last_name: string
          mobile_phone?: string | null
          notes?: string[] | null
          office_phone?: string | null
          personal_email?: string | null
          position?: string | null
          social_facebook?: string | null
          social_instagram?: string | null
          social_linkedin?: string | null
          social_skype?: string | null
          social_tiktok?: string | null
          social_twitter?: string | null
          social_youtube?: string | null
          status?: boolean
          tags?: string[] | null
          updatedAt?: string | null
          updatedBy?: string | null
          website?: string | null
        }
        Update: {
          __v?: number
          account?: string | null
          accountsIDs?: string | null
          assigned_to?: string | null
          birthday?: string | null
          contact_type_id?: string | null
          cratedAt?: string | null
          created_on?: string | null
          createdBy?: string | null
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string | null
          email?: string | null
          first_name?: string | null
          id?: string
          last_activity?: string | null
          last_activity_by?: string | null
          last_name?: string
          mobile_phone?: string | null
          notes?: string[] | null
          office_phone?: string | null
          personal_email?: string | null
          position?: string | null
          social_facebook?: string | null
          social_instagram?: string | null
          social_linkedin?: string | null
          social_skype?: string | null
          social_tiktok?: string | null
          social_twitter?: string | null
          social_youtube?: string | null
          status?: boolean
          tags?: string[] | null
          updatedAt?: string | null
          updatedBy?: string | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_Contacts_accountsIDs_fkey"
            columns: ["accountsIDs"]
            isOneToOne: false
            referencedRelation: "crm_Accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Contacts_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Contacts_contact_type_id_fkey"
            columns: ["contact_type_id"]
            isOneToOne: false
            referencedRelation: "crm_Contact_Types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Contacts_createdBy_fkey"
            columns: ["createdBy"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_ContractLineItems: {
        Row: {
          __v: number
          contractId: string
          createdAt: string
          createdBy: string
          currency: string
          description: string | null
          discount_type: Database["public"]["Enums"]["crm_Discount_Type"]
          discount_value: number
          id: string
          line_total: number
          name: string
          productId: string | null
          quantity: number
          sku: string | null
          sort_order: number
          unit_price: number
          updatedAt: string
          updatedBy: string | null
        }
        ComputedFields: never
        Insert: {
          __v?: number
          contractId: string
          createdAt?: string
          createdBy: string
          currency: string
          description?: string | null
          discount_type?: Database["public"]["Enums"]["crm_Discount_Type"]
          discount_value?: number
          id: string
          line_total: number
          name: string
          productId?: string | null
          quantity?: number
          sku?: string | null
          sort_order?: number
          unit_price: number
          updatedAt: string
          updatedBy?: string | null
        }
        Update: {
          __v?: number
          contractId?: string
          createdAt?: string
          createdBy?: string
          currency?: string
          description?: string | null
          discount_type?: Database["public"]["Enums"]["crm_Discount_Type"]
          discount_value?: number
          id?: string
          line_total?: number
          name?: string
          productId?: string | null
          quantity?: number
          sku?: string | null
          sort_order?: number
          unit_price?: number
          updatedAt?: string
          updatedBy?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_ContractLineItems_contractId_fkey"
            columns: ["contractId"]
            isOneToOne: false
            referencedRelation: "crm_Contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_ContractLineItems_productId_fkey"
            columns: ["productId"]
            isOneToOne: false
            referencedRelation: "crm_Products"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_Contracts: {
        Row: {
          __v: number
          account: string | null
          assigned_to: string | null
          companySignedDate: string | null
          createdAt: string | null
          createdBy: string | null
          currency: string | null
          customerSignedDate: string | null
          deletedAt: string | null
          deletedBy: string | null
          description: string | null
          endDate: string | null
          id: string
          renewalReminderDate: string | null
          snapshot_rate: number | null
          startDate: string | null
          status: Database["public"]["Enums"]["crm_Contracts_Status"]
          title: string
          type: string | null
          updatedAt: string | null
          updatedBy: string | null
          value: number
        }
        ComputedFields: never
        Insert: {
          __v: number
          account?: string | null
          assigned_to?: string | null
          companySignedDate?: string | null
          createdAt?: string | null
          createdBy?: string | null
          currency?: string | null
          customerSignedDate?: string | null
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string | null
          endDate?: string | null
          id: string
          renewalReminderDate?: string | null
          snapshot_rate?: number | null
          startDate?: string | null
          status?: Database["public"]["Enums"]["crm_Contracts_Status"]
          title: string
          type?: string | null
          updatedAt?: string | null
          updatedBy?: string | null
          value: number
        }
        Update: {
          __v?: number
          account?: string | null
          assigned_to?: string | null
          companySignedDate?: string | null
          createdAt?: string | null
          createdBy?: string | null
          currency?: string | null
          customerSignedDate?: string | null
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string | null
          endDate?: string | null
          id?: string
          renewalReminderDate?: string | null
          snapshot_rate?: number | null
          startDate?: string | null
          status?: Database["public"]["Enums"]["crm_Contracts_Status"]
          title?: string
          type?: string | null
          updatedAt?: string | null
          updatedBy?: string | null
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "crm_Contracts_account_fkey"
            columns: ["account"]
            isOneToOne: false
            referencedRelation: "crm_Accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Contracts_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Contracts_currency_fkey"
            columns: ["currency"]
            isOneToOne: false
            referencedRelation: "Currency"
            referencedColumns: ["code"]
          },
        ]
      }
      crm_Document_Chunks: {
        Row: {
          chunk_index: number
          chunk_text: string
          document_id: string
          embedded_at: string
          embedding: string
          id: string
        }
        ComputedFields: never
        Insert: {
          chunk_index: number
          chunk_text: string
          document_id: string
          embedded_at?: string
          embedding: string
          id: string
        }
        Update: {
          chunk_index?: number
          chunk_text?: string
          document_id?: string
          embedded_at?: string
          embedding?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_Document_Chunks_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "Documents"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_Embeddings_Accounts: {
        Row: {
          account_id: string
          content_hash: string
          embedded_at: string
          embedding: string
          id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          content_hash: string
          embedded_at?: string
          embedding: string
          id: string
        }
        Update: {
          account_id?: string
          content_hash?: string
          embedded_at?: string
          embedding?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_Embeddings_Accounts_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "crm_Accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_Embeddings_Contacts: {
        Row: {
          contact_id: string
          content_hash: string
          embedded_at: string
          embedding: string
          id: string
        }
        ComputedFields: never
        Insert: {
          contact_id: string
          content_hash: string
          embedded_at?: string
          embedding: string
          id: string
        }
        Update: {
          contact_id?: string
          content_hash?: string
          embedded_at?: string
          embedding?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_Embeddings_Contacts_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_Contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_Embeddings_Documents: {
        Row: {
          content_hash: string
          document_id: string
          embedded_at: string
          embedding: string
          id: string
        }
        ComputedFields: never
        Insert: {
          content_hash: string
          document_id: string
          embedded_at?: string
          embedding: string
          id: string
        }
        Update: {
          content_hash?: string
          document_id?: string
          embedded_at?: string
          embedding?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_Embeddings_Documents_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "Documents"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_Embeddings_Leads: {
        Row: {
          content_hash: string
          embedded_at: string
          embedding: string
          id: string
          lead_id: string
        }
        ComputedFields: never
        Insert: {
          content_hash: string
          embedded_at?: string
          embedding: string
          id: string
          lead_id: string
        }
        Update: {
          content_hash?: string
          embedded_at?: string
          embedding?: string
          id?: string
          lead_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_Embeddings_Leads_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "crm_Leads"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_Embeddings_Opportunities: {
        Row: {
          content_hash: string
          embedded_at: string
          embedding: string
          id: string
          opportunity_id: string
        }
        ComputedFields: never
        Insert: {
          content_hash: string
          embedded_at?: string
          embedding: string
          id: string
          opportunity_id: string
        }
        Update: {
          content_hash?: string
          embedded_at?: string
          embedding?: string
          id?: string
          opportunity_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_Embeddings_Opportunities_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "crm_Opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_FunnelSettings: {
        Row: {
          cadence_touch1_business_days: number
          cadence_touch2_offset_days: number
          cadence_touch3_offset_days: number
          cadence_touch4_offset_days: number
          cadence_touch5_offset_days: number
          care_checkin_days: number
          care_quarter_count: number
          care_quarter_interval_days: number
          care_referral_days: number
          id: string
          kill_after_days: number
          recycle_after_days: number
          renewal_window_days: number
          updatedAt: string | null
          updatedBy: string | null
        }
        ComputedFields: never
        Insert: {
          cadence_touch1_business_days?: number
          cadence_touch2_offset_days?: number
          cadence_touch3_offset_days?: number
          cadence_touch4_offset_days?: number
          cadence_touch5_offset_days?: number
          care_checkin_days?: number
          care_quarter_count?: number
          care_quarter_interval_days?: number
          care_referral_days?: number
          id: string
          kill_after_days?: number
          recycle_after_days?: number
          renewal_window_days?: number
          updatedAt?: string | null
          updatedBy?: string | null
        }
        Update: {
          cadence_touch1_business_days?: number
          cadence_touch2_offset_days?: number
          cadence_touch3_offset_days?: number
          cadence_touch4_offset_days?: number
          cadence_touch5_offset_days?: number
          care_checkin_days?: number
          care_quarter_count?: number
          care_quarter_interval_days?: number
          care_referral_days?: number
          id?: string
          kill_after_days?: number
          recycle_after_days?: number
          renewal_window_days?: number
          updatedAt?: string | null
          updatedBy?: string | null
        }
        Relationships: []
      }
      crm_Industry_Type: {
        Row: {
          __v: number
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          __v?: number
          id: string
          name: string
        }
        Update: {
          __v?: number
          id?: string
          name?: string
        }
        Relationships: []
      }
      crm_Lead_Sources: {
        Row: {
          __v: number
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          __v?: number
          id: string
          name: string
        }
        Update: {
          __v?: number
          id?: string
          name?: string
        }
        Relationships: []
      }
      crm_Lead_Statuses: {
        Row: {
          __v: number
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          __v?: number
          id: string
          name: string
        }
        Update: {
          __v?: number
          id?: string
          name?: string
        }
        Relationships: []
      }
      crm_Lead_Types: {
        Row: {
          __v: number
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          __v?: number
          id: string
          name: string
        }
        Update: {
          __v?: number
          id?: string
          name?: string
        }
        Relationships: []
      }
      crm_Leads: {
        Row: {
          __v: number
          accountsIDs: string | null
          assigned_to: string | null
          campaign: string | null
          company: string | null
          createdAt: string | null
          createdBy: string | null
          deletedAt: string | null
          deletedBy: string | null
          description: string | null
          email: string | null
          firstName: string | null
          id: string
          jobTitle: string | null
          lastName: string
          lead_source_id: string | null
          lead_status_id: string | null
          lead_type_id: string | null
          phone: string | null
          refered_by: string | null
          updatedAt: string | null
          updatedBy: string | null
        }
        ComputedFields: never
        Insert: {
          __v?: number
          accountsIDs?: string | null
          assigned_to?: string | null
          campaign?: string | null
          company?: string | null
          createdAt?: string | null
          createdBy?: string | null
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string | null
          email?: string | null
          firstName?: string | null
          id: string
          jobTitle?: string | null
          lastName: string
          lead_source_id?: string | null
          lead_status_id?: string | null
          lead_type_id?: string | null
          phone?: string | null
          refered_by?: string | null
          updatedAt?: string | null
          updatedBy?: string | null
        }
        Update: {
          __v?: number
          accountsIDs?: string | null
          assigned_to?: string | null
          campaign?: string | null
          company?: string | null
          createdAt?: string | null
          createdBy?: string | null
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string | null
          email?: string | null
          firstName?: string | null
          id?: string
          jobTitle?: string | null
          lastName?: string
          lead_source_id?: string | null
          lead_status_id?: string | null
          lead_type_id?: string | null
          phone?: string | null
          refered_by?: string | null
          updatedAt?: string | null
          updatedBy?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_Leads_accountsIDs_fkey"
            columns: ["accountsIDs"]
            isOneToOne: false
            referencedRelation: "crm_Accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Leads_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Leads_lead_source_id_fkey"
            columns: ["lead_source_id"]
            isOneToOne: false
            referencedRelation: "crm_Lead_Sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Leads_lead_status_id_fkey"
            columns: ["lead_status_id"]
            isOneToOne: false
            referencedRelation: "crm_Lead_Statuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Leads_lead_type_id_fkey"
            columns: ["lead_type_id"]
            isOneToOne: false
            referencedRelation: "crm_Lead_Types"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_Opportunities: {
        Row: {
          __v: number
          account: string | null
          approval_note: string | null
          approval_requested_at: string | null
          approval_status: Database["public"]["Enums"]["crm_Approval_Status"]
          approved_at: string | null
          approved_by: string | null
          assigned_to: string | null
          budget: number
          campaign: string | null
          close_date: string | null
          contact: string | null
          created_on: string | null
          createdAt: string
          createdBy: string | null
          currency: string | null
          deletedAt: string | null
          deletedBy: string | null
          delivery_deadline: string | null
          description: string | null
          expected_revenue: number
          id: string
          last_activity: string | null
          last_activity_by: string | null
          name: string | null
          next_step: string | null
          sales_stage: string | null
          snapshot_rate: number | null
          stage_entered_at: string | null
          status: Database["public"]["Enums"]["crm_Opportunity_Status"] | null
          type: string | null
          updatedAt: string | null
          updatedBy: string | null
        }
        ComputedFields: never
        Insert: {
          __v?: number
          account?: string | null
          approval_note?: string | null
          approval_requested_at?: string | null
          approval_status?: Database["public"]["Enums"]["crm_Approval_Status"]
          approved_at?: string | null
          approved_by?: string | null
          assigned_to?: string | null
          budget?: number
          campaign?: string | null
          close_date?: string | null
          contact?: string | null
          created_on?: string | null
          createdAt?: string
          createdBy?: string | null
          currency?: string | null
          deletedAt?: string | null
          deletedBy?: string | null
          delivery_deadline?: string | null
          description?: string | null
          expected_revenue?: number
          id: string
          last_activity?: string | null
          last_activity_by?: string | null
          name?: string | null
          next_step?: string | null
          sales_stage?: string | null
          snapshot_rate?: number | null
          stage_entered_at?: string | null
          status?: Database["public"]["Enums"]["crm_Opportunity_Status"] | null
          type?: string | null
          updatedAt?: string | null
          updatedBy?: string | null
        }
        Update: {
          __v?: number
          account?: string | null
          approval_note?: string | null
          approval_requested_at?: string | null
          approval_status?: Database["public"]["Enums"]["crm_Approval_Status"]
          approved_at?: string | null
          approved_by?: string | null
          assigned_to?: string | null
          budget?: number
          campaign?: string | null
          close_date?: string | null
          contact?: string | null
          created_on?: string | null
          createdAt?: string
          createdBy?: string | null
          currency?: string | null
          deletedAt?: string | null
          deletedBy?: string | null
          delivery_deadline?: string | null
          description?: string | null
          expected_revenue?: number
          id?: string
          last_activity?: string | null
          last_activity_by?: string | null
          name?: string | null
          next_step?: string | null
          sales_stage?: string | null
          snapshot_rate?: number | null
          stage_entered_at?: string | null
          status?: Database["public"]["Enums"]["crm_Opportunity_Status"] | null
          type?: string | null
          updatedAt?: string | null
          updatedBy?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_Opportunities_account_fkey"
            columns: ["account"]
            isOneToOne: false
            referencedRelation: "crm_Accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Opportunities_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Opportunities_campaign_fkey"
            columns: ["campaign"]
            isOneToOne: false
            referencedRelation: "crm_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Opportunities_createdBy_fkey"
            columns: ["createdBy"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Opportunities_currency_fkey"
            columns: ["currency"]
            isOneToOne: false
            referencedRelation: "Currency"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "crm_Opportunities_sales_stage_fkey"
            columns: ["sales_stage"]
            isOneToOne: false
            referencedRelation: "crm_Opportunities_Sales_Stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Opportunities_type_fkey"
            columns: ["type"]
            isOneToOne: false
            referencedRelation: "crm_Opportunities_Type"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_Opportunities_Sales_Stages: {
        Row: {
          __v: number
          id: string
          name: string
          order: number | null
          probability: number | null
          stage_kind: string | null
        }
        ComputedFields: never
        Insert: {
          __v?: number
          id: string
          name: string
          order?: number | null
          probability?: number | null
          stage_kind?: string | null
        }
        Update: {
          __v?: number
          id?: string
          name?: string
          order?: number | null
          probability?: number | null
          stage_kind?: string | null
        }
        Relationships: []
      }
      crm_Opportunities_Type: {
        Row: {
          __v: number
          id: string
          name: string
          order: number | null
        }
        ComputedFields: never
        Insert: {
          __v?: number
          id: string
          name: string
          order?: number | null
        }
        Update: {
          __v?: number
          id?: string
          name?: string
          order?: number | null
        }
        Relationships: []
      }
      crm_OpportunityLineItems: {
        Row: {
          __v: number
          createdAt: string
          createdBy: string
          currency: string
          description: string | null
          discount_type: Database["public"]["Enums"]["crm_Discount_Type"]
          discount_value: number
          id: string
          line_total: number
          name: string
          opportunityId: string
          productId: string | null
          quantity: number
          sku: string | null
          sort_order: number
          unit_price: number
          updatedAt: string
          updatedBy: string | null
        }
        ComputedFields: never
        Insert: {
          __v?: number
          createdAt?: string
          createdBy: string
          currency: string
          description?: string | null
          discount_type?: Database["public"]["Enums"]["crm_Discount_Type"]
          discount_value?: number
          id: string
          line_total: number
          name: string
          opportunityId: string
          productId?: string | null
          quantity?: number
          sku?: string | null
          sort_order?: number
          unit_price: number
          updatedAt: string
          updatedBy?: string | null
        }
        Update: {
          __v?: number
          createdAt?: string
          createdBy?: string
          currency?: string
          description?: string | null
          discount_type?: Database["public"]["Enums"]["crm_Discount_Type"]
          discount_value?: number
          id?: string
          line_total?: number
          name?: string
          opportunityId?: string
          productId?: string | null
          quantity?: number
          sku?: string | null
          sort_order?: number
          unit_price?: number
          updatedAt?: string
          updatedBy?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_OpportunityLineItems_opportunityId_fkey"
            columns: ["opportunityId"]
            isOneToOne: false
            referencedRelation: "crm_Opportunities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_OpportunityLineItems_productId_fkey"
            columns: ["productId"]
            isOneToOne: false
            referencedRelation: "crm_Products"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_OrderLines: {
        Row: {
          id: string
          lineSubtotal: number
          lineTotal: number
          lineVat: number
          listPrice: number
          orderId: string
          position: number
          priceRuleId: string | null
          productId: string
          productName: string
          quantity: number
          sku: string | null
          unit: string | null
          unitPrice: number
          unitPriceOverridden: boolean
          vatRate: number
        }
        ComputedFields: never
        Insert: {
          id: string
          lineSubtotal: number
          lineTotal: number
          lineVat: number
          listPrice: number
          orderId: string
          position: number
          priceRuleId?: string | null
          productId: string
          productName: string
          quantity: number
          sku?: string | null
          unit?: string | null
          unitPrice: number
          unitPriceOverridden?: boolean
          vatRate?: number
        }
        Update: {
          id?: string
          lineSubtotal?: number
          lineTotal?: number
          lineVat?: number
          listPrice?: number
          orderId?: string
          position?: number
          priceRuleId?: string | null
          productId?: string
          productName?: string
          quantity?: number
          sku?: string | null
          unit?: string | null
          unitPrice?: number
          unitPriceOverridden?: boolean
          vatRate?: number
        }
        Relationships: [
          {
            foreignKeyName: "crm_OrderLines_orderId_fkey"
            columns: ["orderId"]
            isOneToOne: false
            referencedRelation: "crm_Orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_OrderLines_productId_fkey"
            columns: ["productId"]
            isOneToOne: false
            referencedRelation: "crm_Products"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_Orders: {
        Row: {
          accountId: string
          approvalNote: string | null
          approvalRequestedAt: string | null
          approvedAt: string | null
          approvedBy: string | null
          contactId: string | null
          createdAt: string
          createdBy: string | null
          currency: string
          externalRef: string | null
          grandTotal: number
          id: string
          note: string | null
          number: string
          orderDate: string
          ownerId: string | null
          priceListId: string | null
          requestedDeliveryDate: string | null
          seriesId: string
          shipping_city: string | null
          shipping_country: string | null
          shipping_postal_code: string | null
          shipping_state: string | null
          shipping_street: string | null
          source: Database["public"]["Enums"]["crm_Order_Source"]
          status: Database["public"]["Enums"]["crm_Order_Status"]
          subtotal: number
          updatedAt: string
          updatedBy: string | null
          vatTotal: number
        }
        ComputedFields: never
        Insert: {
          accountId: string
          approvalNote?: string | null
          approvalRequestedAt?: string | null
          approvedAt?: string | null
          approvedBy?: string | null
          contactId?: string | null
          createdAt?: string
          createdBy?: string | null
          currency: string
          externalRef?: string | null
          grandTotal?: number
          id: string
          note?: string | null
          number: string
          orderDate?: string
          ownerId?: string | null
          priceListId?: string | null
          requestedDeliveryDate?: string | null
          seriesId: string
          shipping_city?: string | null
          shipping_country?: string | null
          shipping_postal_code?: string | null
          shipping_state?: string | null
          shipping_street?: string | null
          source?: Database["public"]["Enums"]["crm_Order_Source"]
          status?: Database["public"]["Enums"]["crm_Order_Status"]
          subtotal?: number
          updatedAt: string
          updatedBy?: string | null
          vatTotal?: number
        }
        Update: {
          accountId?: string
          approvalNote?: string | null
          approvalRequestedAt?: string | null
          approvedAt?: string | null
          approvedBy?: string | null
          contactId?: string | null
          createdAt?: string
          createdBy?: string | null
          currency?: string
          externalRef?: string | null
          grandTotal?: number
          id?: string
          note?: string | null
          number?: string
          orderDate?: string
          ownerId?: string | null
          priceListId?: string | null
          requestedDeliveryDate?: string | null
          seriesId?: string
          shipping_city?: string | null
          shipping_country?: string | null
          shipping_postal_code?: string | null
          shipping_state?: string | null
          shipping_street?: string | null
          source?: Database["public"]["Enums"]["crm_Order_Source"]
          status?: Database["public"]["Enums"]["crm_Order_Status"]
          subtotal?: number
          updatedAt?: string
          updatedBy?: string | null
          vatTotal?: number
        }
        Relationships: [
          {
            foreignKeyName: "crm_Orders_accountId_fkey"
            columns: ["accountId"]
            isOneToOne: false
            referencedRelation: "crm_Accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Orders_contactId_fkey"
            columns: ["contactId"]
            isOneToOne: false
            referencedRelation: "crm_Contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Orders_currency_fkey"
            columns: ["currency"]
            isOneToOne: false
            referencedRelation: "Currency"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "crm_Orders_ownerId_fkey"
            columns: ["ownerId"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Orders_priceListId_fkey"
            columns: ["priceListId"]
            isOneToOne: false
            referencedRelation: "crm_PriceLists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Orders_seriesId_fkey"
            columns: ["seriesId"]
            isOneToOne: false
            referencedRelation: "NumberSeries"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_PriceListRules: {
        Row: {
          appliesTo: Database["public"]["Enums"]["crm_PriceRule_Target"]
          base: Database["public"]["Enums"]["crm_PriceRule_Base"]
          basePriceListId: string | null
          categoryId: string | null
          computePrice: Database["public"]["Enums"]["crm_PriceRule_Compute"]
          createdAt: string
          dateEnd: string | null
          dateStart: string | null
          externalRef: string | null
          fixedPrice: number | null
          id: string
          minQuantity: number
          percentPrice: number | null
          priceDiscount: number
          priceListId: string
          priceMaxMargin: number | null
          priceMinMargin: number | null
          priceRound: number | null
          priceSurcharge: number
          productId: string | null
          updatedAt: string
        }
        ComputedFields: never
        Insert: {
          appliesTo?: Database["public"]["Enums"]["crm_PriceRule_Target"]
          base?: Database["public"]["Enums"]["crm_PriceRule_Base"]
          basePriceListId?: string | null
          categoryId?: string | null
          computePrice?: Database["public"]["Enums"]["crm_PriceRule_Compute"]
          createdAt?: string
          dateEnd?: string | null
          dateStart?: string | null
          externalRef?: string | null
          fixedPrice?: number | null
          id: string
          minQuantity?: number
          percentPrice?: number | null
          priceDiscount?: number
          priceListId: string
          priceMaxMargin?: number | null
          priceMinMargin?: number | null
          priceRound?: number | null
          priceSurcharge?: number
          productId?: string | null
          updatedAt: string
        }
        Update: {
          appliesTo?: Database["public"]["Enums"]["crm_PriceRule_Target"]
          base?: Database["public"]["Enums"]["crm_PriceRule_Base"]
          basePriceListId?: string | null
          categoryId?: string | null
          computePrice?: Database["public"]["Enums"]["crm_PriceRule_Compute"]
          createdAt?: string
          dateEnd?: string | null
          dateStart?: string | null
          externalRef?: string | null
          fixedPrice?: number | null
          id?: string
          minQuantity?: number
          percentPrice?: number | null
          priceDiscount?: number
          priceListId?: string
          priceMaxMargin?: number | null
          priceMinMargin?: number | null
          priceRound?: number | null
          priceSurcharge?: number
          productId?: string | null
          updatedAt?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_PriceListRules_basePriceListId_fkey"
            columns: ["basePriceListId"]
            isOneToOne: false
            referencedRelation: "crm_PriceLists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_PriceListRules_categoryId_fkey"
            columns: ["categoryId"]
            isOneToOne: false
            referencedRelation: "crm_ProductCategories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_PriceListRules_priceListId_fkey"
            columns: ["priceListId"]
            isOneToOne: false
            referencedRelation: "crm_PriceLists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_PriceListRules_productId_fkey"
            columns: ["productId"]
            isOneToOne: false
            referencedRelation: "crm_Products"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_PriceLists: {
        Row: {
          createdAt: string
          createdBy: string | null
          currency: string
          externalRef: string | null
          id: string
          isActive: boolean
          name: string
          source: Database["public"]["Enums"]["crm_PriceList_Source"]
          updatedAt: string
          updatedBy: string | null
        }
        ComputedFields: never
        Insert: {
          createdAt?: string
          createdBy?: string | null
          currency: string
          externalRef?: string | null
          id: string
          isActive?: boolean
          name: string
          source?: Database["public"]["Enums"]["crm_PriceList_Source"]
          updatedAt: string
          updatedBy?: string | null
        }
        Update: {
          createdAt?: string
          createdBy?: string | null
          currency?: string
          externalRef?: string | null
          id?: string
          isActive?: boolean
          name?: string
          source?: Database["public"]["Enums"]["crm_PriceList_Source"]
          updatedAt?: string
          updatedBy?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_PriceLists_currency_fkey"
            columns: ["currency"]
            isOneToOne: false
            referencedRelation: "Currency"
            referencedColumns: ["code"]
          },
        ]
      }
      crm_ProductCategories: {
        Row: {
          createdAt: string
          createdBy: string | null
          description: string | null
          externalRef: string | null
          id: string
          isActive: boolean
          name: string
          order: number
          parentId: string | null
          source: Database["public"]["Enums"]["crm_Product_Source"]
          updatedAt: string
          updatedBy: string | null
        }
        ComputedFields: never
        Insert: {
          createdAt?: string
          createdBy?: string | null
          description?: string | null
          externalRef?: string | null
          id: string
          isActive?: boolean
          name: string
          order?: number
          parentId?: string | null
          source?: Database["public"]["Enums"]["crm_Product_Source"]
          updatedAt: string
          updatedBy?: string | null
        }
        Update: {
          createdAt?: string
          createdBy?: string | null
          description?: string | null
          externalRef?: string | null
          id?: string
          isActive?: boolean
          name?: string
          order?: number
          parentId?: string | null
          source?: Database["public"]["Enums"]["crm_Product_Source"]
          updatedAt?: string
          updatedBy?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_ProductCategories_parentId_fkey"
            columns: ["parentId"]
            isOneToOne: false
            referencedRelation: "crm_ProductCategories"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_Products: {
        Row: {
          __v: number
          billing_period:
            | Database["public"]["Enums"]["crm_Billing_Period"]
            | null
          categoryId: string | null
          createdAt: string
          createdBy: string | null
          currency: string
          deletedAt: string | null
          deletedBy: string | null
          description: string | null
          externalRef: string | null
          id: string
          is_recurring: boolean
          name: string
          sku: string | null
          source: Database["public"]["Enums"]["crm_Product_Source"]
          status: Database["public"]["Enums"]["crm_Product_Status"]
          tax_rate: number | null
          type: Database["public"]["Enums"]["crm_Product_Type"]
          unit: string | null
          unit_cost: number | null
          unit_price: number
          updatedAt: string
          updatedBy: string | null
        }
        ComputedFields: never
        Insert: {
          __v?: number
          billing_period?:
            | Database["public"]["Enums"]["crm_Billing_Period"]
            | null
          categoryId?: string | null
          createdAt?: string
          createdBy?: string | null
          currency: string
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string | null
          externalRef?: string | null
          id: string
          is_recurring?: boolean
          name: string
          sku?: string | null
          source?: Database["public"]["Enums"]["crm_Product_Source"]
          status?: Database["public"]["Enums"]["crm_Product_Status"]
          tax_rate?: number | null
          type: Database["public"]["Enums"]["crm_Product_Type"]
          unit?: string | null
          unit_cost?: number | null
          unit_price: number
          updatedAt: string
          updatedBy?: string | null
        }
        Update: {
          __v?: number
          billing_period?:
            | Database["public"]["Enums"]["crm_Billing_Period"]
            | null
          categoryId?: string | null
          createdAt?: string
          createdBy?: string | null
          currency?: string
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string | null
          externalRef?: string | null
          id?: string
          is_recurring?: boolean
          name?: string
          sku?: string | null
          source?: Database["public"]["Enums"]["crm_Product_Source"]
          status?: Database["public"]["Enums"]["crm_Product_Status"]
          tax_rate?: number | null
          type?: Database["public"]["Enums"]["crm_Product_Type"]
          unit?: string | null
          unit_cost?: number | null
          unit_price?: number
          updatedAt?: string
          updatedBy?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_Products_categoryId_fkey"
            columns: ["categoryId"]
            isOneToOne: false
            referencedRelation: "crm_ProductCategories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Products_createdBy_fkey"
            columns: ["createdBy"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Products_currency_fkey"
            columns: ["currency"]
            isOneToOne: false
            referencedRelation: "Currency"
            referencedColumns: ["code"]
          },
        ]
      }
      crm_Report_Config: {
        Row: {
          category: string
          createdAt: string
          createdBy: string
          filters: NonNullable<Json>
          id: string
          isShared: boolean
          name: string
          updatedAt: string
        }
        ComputedFields: never
        Insert: {
          category: string
          createdAt?: string
          createdBy: string
          filters: NonNullable<Json>
          id: string
          isShared?: boolean
          name: string
          updatedAt: string
        }
        Update: {
          category?: string
          createdAt?: string
          createdBy?: string
          filters?: NonNullable<Json>
          id?: string
          isShared?: boolean
          name?: string
          updatedAt?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_Report_Config_createdBy_fkey"
            columns: ["createdBy"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_Report_Schedule: {
        Row: {
          createdAt: string
          createdBy: string
          cronExpression: string
          format: string
          id: string
          isActive: boolean
          lastSentAt: string | null
          recipients: NonNullable<Json>
          reportConfigId: string
          updatedAt: string
        }
        ComputedFields: never
        Insert: {
          createdAt?: string
          createdBy: string
          cronExpression: string
          format: string
          id: string
          isActive?: boolean
          lastSentAt?: string | null
          recipients: NonNullable<Json>
          reportConfigId: string
          updatedAt: string
        }
        Update: {
          createdAt?: string
          createdBy?: string
          cronExpression?: string
          format?: string
          id?: string
          isActive?: boolean
          lastSentAt?: string | null
          recipients?: NonNullable<Json>
          reportConfigId?: string
          updatedAt?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_Report_Schedule_createdBy_fkey"
            columns: ["createdBy"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Report_Schedule_reportConfigId_fkey"
            columns: ["reportConfigId"]
            isOneToOne: false
            referencedRelation: "crm_Report_Config"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_SystemSettings: {
        Row: {
          key: string
          updatedAt: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updatedAt: string
          value: string
        }
        Update: {
          key?: string
          updatedAt?: string
          value?: string
        }
        Relationships: []
      }
      crm_Target_Contact: {
        Row: {
          contactId: string | null
          createdAt: string
          email: string | null
          enrichedAt: string | null
          enrichStatus: Database["public"]["Enums"]["crm_Enrichment_Status"]
          id: string
          linkedinUrl: string | null
          name: string | null
          phone: string | null
          source: string
          targetId: string
          title: string | null
          updatedAt: string
        }
        ComputedFields: never
        Insert: {
          contactId?: string | null
          createdAt?: string
          email?: string | null
          enrichedAt?: string | null
          enrichStatus?: Database["public"]["Enums"]["crm_Enrichment_Status"]
          id: string
          linkedinUrl?: string | null
          name?: string | null
          phone?: string | null
          source?: string
          targetId: string
          title?: string | null
          updatedAt: string
        }
        Update: {
          contactId?: string | null
          createdAt?: string
          email?: string | null
          enrichedAt?: string | null
          enrichStatus?: Database["public"]["Enums"]["crm_Enrichment_Status"]
          id?: string
          linkedinUrl?: string | null
          name?: string | null
          phone?: string | null
          source?: string
          targetId?: string
          title?: string | null
          updatedAt?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_Target_Contact_contactId_fkey"
            columns: ["contactId"]
            isOneToOne: false
            referencedRelation: "crm_Contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Target_Contact_targetId_fkey"
            columns: ["targetId"]
            isOneToOne: false
            referencedRelation: "crm_Targets"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_Target_Enrichment: {
        Row: {
          createdAt: string
          error: string | null
          fields: string[] | null
          id: string
          result: Json | null
          status: Database["public"]["Enums"]["crm_Enrichment_Status"]
          targetId: string
          triggeredBy: string | null
          updatedAt: string
        }
        ComputedFields: never
        Insert: {
          createdAt?: string
          error?: string | null
          fields?: string[] | null
          id: string
          result?: Json | null
          status?: Database["public"]["Enums"]["crm_Enrichment_Status"]
          targetId: string
          triggeredBy?: string | null
          updatedAt: string
        }
        Update: {
          createdAt?: string
          error?: string | null
          fields?: string[] | null
          id?: string
          result?: Json | null
          status?: Database["public"]["Enums"]["crm_Enrichment_Status"]
          targetId?: string
          triggeredBy?: string | null
          updatedAt?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_Target_Enrichment_targetId_fkey"
            columns: ["targetId"]
            isOneToOne: false
            referencedRelation: "crm_Targets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Target_Enrichment_triggeredBy_fkey"
            columns: ["triggeredBy"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_TargetLists: {
        Row: {
          created_by: string | null
          created_on: string | null
          deletedAt: string | null
          deletedBy: string | null
          description: string | null
          id: string
          name: string
          status: boolean
          updatedAt: string | null
        }
        ComputedFields: never
        Insert: {
          created_by?: string | null
          created_on?: string | null
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string | null
          id: string
          name: string
          status?: boolean
          updatedAt?: string | null
        }
        Update: {
          created_by?: string | null
          created_on?: string | null
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string | null
          id?: string
          name?: string
          status?: boolean
          updatedAt?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_TargetLists_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_Targets: {
        Row: {
          city: string | null
          company: string | null
          company_email: string | null
          company_phone: string | null
          company_website: string | null
          converted_account_id: string | null
          converted_at: string | null
          converted_contact_id: string | null
          country: string | null
          created_by: string | null
          created_on: string | null
          deletedAt: string | null
          deletedBy: string | null
          description: string | null
          do_not_email: boolean
          do_not_email_at: string | null
          email: string | null
          employees: string | null
          first_name: string | null
          id: string
          industry: string | null
          last_name: string
          mobile_phone: string | null
          notes: string[] | null
          office_phone: string | null
          personal_email: string | null
          personal_website: string | null
          position: string | null
          social_facebook: string | null
          social_instagram: string | null
          social_linkedin: string | null
          social_x: string | null
          status: boolean
          tags: string[] | null
          updatedAt: string | null
          updatedBy: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          company?: string | null
          company_email?: string | null
          company_phone?: string | null
          company_website?: string | null
          converted_account_id?: string | null
          converted_at?: string | null
          converted_contact_id?: string | null
          country?: string | null
          created_by?: string | null
          created_on?: string | null
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string | null
          do_not_email?: boolean
          do_not_email_at?: string | null
          email?: string | null
          employees?: string | null
          first_name?: string | null
          id: string
          industry?: string | null
          last_name: string
          mobile_phone?: string | null
          notes?: string[] | null
          office_phone?: string | null
          personal_email?: string | null
          personal_website?: string | null
          position?: string | null
          social_facebook?: string | null
          social_instagram?: string | null
          social_linkedin?: string | null
          social_x?: string | null
          status?: boolean
          tags?: string[] | null
          updatedAt?: string | null
          updatedBy?: string | null
        }
        Update: {
          city?: string | null
          company?: string | null
          company_email?: string | null
          company_phone?: string | null
          company_website?: string | null
          converted_account_id?: string | null
          converted_at?: string | null
          converted_contact_id?: string | null
          country?: string | null
          created_by?: string | null
          created_on?: string | null
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string | null
          do_not_email?: boolean
          do_not_email_at?: string | null
          email?: string | null
          employees?: string | null
          first_name?: string | null
          id?: string
          industry?: string | null
          last_name?: string
          mobile_phone?: string | null
          notes?: string[] | null
          office_phone?: string | null
          personal_email?: string | null
          personal_website?: string | null
          position?: string | null
          social_facebook?: string | null
          social_instagram?: string | null
          social_linkedin?: string | null
          social_x?: string | null
          status?: boolean
          tags?: string[] | null
          updatedAt?: string | null
          updatedBy?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_Targets_converted_account_id_fkey"
            columns: ["converted_account_id"]
            isOneToOne: false
            referencedRelation: "crm_Accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Targets_converted_contact_id_fkey"
            columns: ["converted_contact_id"]
            isOneToOne: false
            referencedRelation: "crm_Contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_Targets_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      Currency: {
        Row: {
          code: string
          createdAt: string
          isDefault: boolean
          isEnabled: boolean
          name: string
          symbol: string
          updatedAt: string
        }
        ComputedFields: never
        Insert: {
          code: string
          createdAt?: string
          isDefault?: boolean
          isEnabled?: boolean
          name: string
          symbol: string
          updatedAt: string
        }
        Update: {
          code?: string
          createdAt?: string
          isDefault?: boolean
          isEnabled?: boolean
          name?: string
          symbol?: string
          updatedAt?: string
        }
        Relationships: []
      }
      Documents: {
        Row: {
          __v: number | null
          assigned_user: string | null
          connected_documents: string[] | null
          content_hash: string | null
          content_text: string | null
          created_by_user: string | null
          createdAt: string | null
          createdBy: string | null
          date_created: string | null
          deletedAt: string | null
          deletedBy: string | null
          description: string | null
          document_file_mimeType: string
          document_file_url: string
          document_name: string
          document_system_type:
            | Database["public"]["Enums"]["DocumentSystemType"]
            | null
          document_type: string | null
          favourite: boolean | null
          id: string
          key: string | null
          last_updated: string | null
          parent_document_id: string | null
          processing_error: string | null
          processing_status: Database["public"]["Enums"]["DocumentProcessingStatus"]
          size: number | null
          status: string | null
          summary: string | null
          tags: Json | null
          thumbnail_url: string | null
          updatedAt: string | null
          version: number
          visibility: string | null
        }
        ComputedFields: never
        Insert: {
          __v?: number | null
          assigned_user?: string | null
          connected_documents?: string[] | null
          content_hash?: string | null
          content_text?: string | null
          created_by_user?: string | null
          createdAt?: string | null
          createdBy?: string | null
          date_created?: string | null
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string | null
          document_file_mimeType: string
          document_file_url: string
          document_name: string
          document_system_type?:
            | Database["public"]["Enums"]["DocumentSystemType"]
            | null
          document_type?: string | null
          favourite?: boolean | null
          id: string
          key?: string | null
          last_updated?: string | null
          parent_document_id?: string | null
          processing_error?: string | null
          processing_status?: Database["public"]["Enums"]["DocumentProcessingStatus"]
          size?: number | null
          status?: string | null
          summary?: string | null
          tags?: Json | null
          thumbnail_url?: string | null
          updatedAt?: string | null
          version?: number
          visibility?: string | null
        }
        Update: {
          __v?: number | null
          assigned_user?: string | null
          connected_documents?: string[] | null
          content_hash?: string | null
          content_text?: string | null
          created_by_user?: string | null
          createdAt?: string | null
          createdBy?: string | null
          date_created?: string | null
          deletedAt?: string | null
          deletedBy?: string | null
          description?: string | null
          document_file_mimeType?: string
          document_file_url?: string
          document_name?: string
          document_system_type?:
            | Database["public"]["Enums"]["DocumentSystemType"]
            | null
          document_type?: string | null
          favourite?: boolean | null
          id?: string
          key?: string | null
          last_updated?: string | null
          parent_document_id?: string | null
          processing_error?: string | null
          processing_status?: Database["public"]["Enums"]["DocumentProcessingStatus"]
          size?: number | null
          status?: string | null
          summary?: string | null
          tags?: Json | null
          thumbnail_url?: string | null
          updatedAt?: string | null
          version?: number
          visibility?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "Documents_assigned_user_fkey"
            columns: ["assigned_user"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Documents_created_by_user_fkey"
            columns: ["created_by_user"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Documents_document_type_fkey"
            columns: ["document_type"]
            isOneToOne: false
            referencedRelation: "Documents_Types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Documents_parent_document_id_fkey"
            columns: ["parent_document_id"]
            isOneToOne: false
            referencedRelation: "Documents"
            referencedColumns: ["id"]
          },
        ]
      }
      Documents_Types: {
        Row: {
          __v: number
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          __v: number
          id: string
          name: string
        }
        Update: {
          __v?: number
          id?: string
          name?: string
        }
        Relationships: []
      }
      DocumentsToAccounts: {
        Row: {
          account_id: string
          document_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          document_id: string
        }
        Update: {
          account_id?: string
          document_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "DocumentsToAccounts_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "crm_Accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "DocumentsToAccounts_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "Documents"
            referencedColumns: ["id"]
          },
        ]
      }
      DocumentsToContacts: {
        Row: {
          contact_id: string
          document_id: string
        }
        ComputedFields: never
        Insert: {
          contact_id: string
          document_id: string
        }
        Update: {
          contact_id?: string
          document_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "DocumentsToContacts_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_Contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "DocumentsToContacts_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "Documents"
            referencedColumns: ["id"]
          },
        ]
      }
      DocumentsToCrmAccountsTasks: {
        Row: {
          crm_accounts_task_id: string
          document_id: string
        }
        ComputedFields: never
        Insert: {
          crm_accounts_task_id: string
          document_id: string
        }
        Update: {
          crm_accounts_task_id?: string
          document_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "DocumentsToCrmAccountsTasks_crm_accounts_task_id_fkey"
            columns: ["crm_accounts_task_id"]
            isOneToOne: false
            referencedRelation: "crm_Accounts_Tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "DocumentsToCrmAccountsTasks_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "Documents"
            referencedColumns: ["id"]
          },
        ]
      }
      DocumentsToLeads: {
        Row: {
          document_id: string
          lead_id: string
        }
        ComputedFields: never
        Insert: {
          document_id: string
          lead_id: string
        }
        Update: {
          document_id?: string
          lead_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "DocumentsToLeads_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "Documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "DocumentsToLeads_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "crm_Leads"
            referencedColumns: ["id"]
          },
        ]
      }
      DocumentsToOpportunities: {
        Row: {
          document_id: string
          opportunity_id: string
        }
        ComputedFields: never
        Insert: {
          document_id: string
          opportunity_id: string
        }
        Update: {
          document_id?: string
          opportunity_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "DocumentsToOpportunities_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "Documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "DocumentsToOpportunities_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "crm_Opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      DocumentsToTasks: {
        Row: {
          document_id: string
          task_id: string
        }
        ComputedFields: never
        Insert: {
          document_id: string
          task_id: string
        }
        Update: {
          document_id?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "DocumentsToTasks_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "Documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "DocumentsToTasks_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "Tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      Email: {
        Row: {
          bccRecipients: NonNullable<Json>
          bodyHtml: string | null
          bodyText: string | null
          ccRecipients: NonNullable<Json>
          createdAt: string
          emailAccountId: string
          folder: Database["public"]["Enums"]["EmailFolder"]
          fromEmail: string | null
          fromName: string | null
          id: string
          imapUid: number | null
          isDeleted: boolean
          isRead: boolean
          rfcMessageId: string
          sentAt: string | null
          subject: string | null
          toRecipients: NonNullable<Json>
          updatedAt: string
          userId: string
        }
        ComputedFields: never
        Insert: {
          bccRecipients?: NonNullable<Json>
          bodyHtml?: string | null
          bodyText?: string | null
          ccRecipients?: NonNullable<Json>
          createdAt?: string
          emailAccountId: string
          folder: Database["public"]["Enums"]["EmailFolder"]
          fromEmail?: string | null
          fromName?: string | null
          id: string
          imapUid?: number | null
          isDeleted?: boolean
          isRead?: boolean
          rfcMessageId: string
          sentAt?: string | null
          subject?: string | null
          toRecipients?: NonNullable<Json>
          updatedAt: string
          userId: string
        }
        Update: {
          bccRecipients?: NonNullable<Json>
          bodyHtml?: string | null
          bodyText?: string | null
          ccRecipients?: NonNullable<Json>
          createdAt?: string
          emailAccountId?: string
          folder?: Database["public"]["Enums"]["EmailFolder"]
          fromEmail?: string | null
          fromName?: string | null
          id?: string
          imapUid?: number | null
          isDeleted?: boolean
          isRead?: boolean
          rfcMessageId?: string
          sentAt?: string | null
          subject?: string | null
          toRecipients?: NonNullable<Json>
          updatedAt?: string
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "Email_emailAccountId_fkey"
            columns: ["emailAccountId"]
            isOneToOne: false
            referencedRelation: "EmailAccount"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Email_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      EmailAccount: {
        Row: {
          allowSelfSignedTls: boolean
          createdAt: string
          id: string
          imapHost: string
          imapPort: number
          imapSsl: boolean
          inboxLastUid: number | null
          isActive: boolean
          label: string
          lastSyncedAt: string | null
          passwordEncrypted: string
          sentFolderName: string
          sentLastUid: number | null
          smtpHost: string
          smtpPort: number
          smtpSsl: boolean
          updatedAt: string
          userId: string
          username: string
        }
        ComputedFields: never
        Insert: {
          allowSelfSignedTls?: boolean
          createdAt?: string
          id: string
          imapHost: string
          imapPort: number
          imapSsl?: boolean
          inboxLastUid?: number | null
          isActive?: boolean
          label: string
          lastSyncedAt?: string | null
          passwordEncrypted: string
          sentFolderName?: string
          sentLastUid?: number | null
          smtpHost: string
          smtpPort: number
          smtpSsl?: boolean
          updatedAt: string
          userId: string
          username: string
        }
        Update: {
          allowSelfSignedTls?: boolean
          createdAt?: string
          id?: string
          imapHost?: string
          imapPort?: number
          imapSsl?: boolean
          inboxLastUid?: number | null
          isActive?: boolean
          label?: string
          lastSyncedAt?: string | null
          passwordEncrypted?: string
          sentFolderName?: string
          sentLastUid?: number | null
          smtpHost?: string
          smtpPort?: number
          smtpSsl?: boolean
          updatedAt?: string
          userId?: string
          username?: string
        }
        Relationships: [
          {
            foreignKeyName: "EmailAccount_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      EmailEmbedding: {
        Row: {
          contentHash: string
          emailId: string
          embeddedAt: string
          embedding: string
          id: string
        }
        ComputedFields: never
        Insert: {
          contentHash: string
          emailId: string
          embeddedAt?: string
          embedding: string
          id: string
        }
        Update: {
          contentHash?: string
          emailId?: string
          embeddedAt?: string
          embedding?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "EmailEmbedding_emailId_fkey"
            columns: ["emailId"]
            isOneToOne: false
            referencedRelation: "Email"
            referencedColumns: ["id"]
          },
        ]
      }
      EmailsToAccounts: {
        Row: {
          accountId: string
          emailId: string
        }
        ComputedFields: never
        Insert: {
          accountId: string
          emailId: string
        }
        Update: {
          accountId?: string
          emailId?: string
        }
        Relationships: [
          {
            foreignKeyName: "EmailsToAccounts_accountId_fkey"
            columns: ["accountId"]
            isOneToOne: false
            referencedRelation: "crm_Accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "EmailsToAccounts_emailId_fkey"
            columns: ["emailId"]
            isOneToOne: false
            referencedRelation: "Email"
            referencedColumns: ["id"]
          },
        ]
      }
      EmailsToContacts: {
        Row: {
          contactId: string
          emailId: string
        }
        ComputedFields: never
        Insert: {
          contactId: string
          emailId: string
        }
        Update: {
          contactId?: string
          emailId?: string
        }
        Relationships: [
          {
            foreignKeyName: "EmailsToContacts_contactId_fkey"
            columns: ["contactId"]
            isOneToOne: false
            referencedRelation: "crm_Contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "EmailsToContacts_emailId_fkey"
            columns: ["emailId"]
            isOneToOne: false
            referencedRelation: "Email"
            referencedColumns: ["id"]
          },
        ]
      }
      Employees: {
        Row: {
          __v: number
          avatar: string
          email: string | null
          id: string
          name: string
          salary: number
          status: string
        }
        ComputedFields: never
        Insert: {
          __v: number
          avatar: string
          email?: string | null
          id: string
          name: string
          salary: number
          status: string
        }
        Update: {
          __v?: number
          avatar?: string
          email?: string | null
          id?: string
          name?: string
          salary?: number
          status?: string
        }
        Relationships: []
      }
      ExchangeRate: {
        Row: {
          createdAt: string
          effectiveDate: string
          fromCurrency: string
          id: string
          rate: number
          source: Database["public"]["Enums"]["ExchangeRateSource"]
          toCurrency: string
          updatedAt: string
        }
        ComputedFields: never
        Insert: {
          createdAt?: string
          effectiveDate?: string
          fromCurrency: string
          id: string
          rate: number
          source?: Database["public"]["Enums"]["ExchangeRateSource"]
          toCurrency: string
          updatedAt: string
        }
        Update: {
          createdAt?: string
          effectiveDate?: string
          fromCurrency?: string
          id?: string
          rate?: number
          source?: Database["public"]["Enums"]["ExchangeRateSource"]
          toCurrency?: string
          updatedAt?: string
        }
        Relationships: [
          {
            foreignKeyName: "ExchangeRate_fromCurrency_fkey"
            columns: ["fromCurrency"]
            isOneToOne: false
            referencedRelation: "Currency"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "ExchangeRate_toCurrency_fkey"
            columns: ["toCurrency"]
            isOneToOne: false
            referencedRelation: "Currency"
            referencedColumns: ["code"]
          },
        ]
      }
      ImageUpload: {
        Row: {
          id: string
        }
        ComputedFields: never
        Insert: {
          id: string
        }
        Update: {
          id?: string
        }
        Relationships: []
      }
      InstalledPlugin: {
        Row: {
          id: string
          installedAt: string
          installedBy: string | null
          secrets: string | null
          settings: NonNullable<Json>
          status: Database["public"]["Enums"]["PluginStatus"]
          updatedAt: string
          version: string
        }
        ComputedFields: never
        Insert: {
          id: string
          installedAt?: string
          installedBy?: string | null
          secrets?: string | null
          settings?: NonNullable<Json>
          status?: Database["public"]["Enums"]["PluginStatus"]
          updatedAt: string
          version: string
        }
        Update: {
          id?: string
          installedAt?: string
          installedBy?: string | null
          secrets?: string | null
          settings?: NonNullable<Json>
          status?: Database["public"]["Enums"]["PluginStatus"]
          updatedAt?: string
          version?: string
        }
        Relationships: []
      }
      Invoice_Activity: {
        Row: {
          action: string
          actorId: string | null
          createdAt: string
          id: string
          invoiceId: string
          meta: Json | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actorId?: string | null
          createdAt?: string
          id: string
          invoiceId: string
          meta?: Json | null
        }
        Update: {
          action?: string
          actorId?: string | null
          createdAt?: string
          id?: string
          invoiceId?: string
          meta?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "Invoice_Activity_actorId_fkey"
            columns: ["actorId"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Invoice_Activity_invoiceId_fkey"
            columns: ["invoiceId"]
            isOneToOne: false
            referencedRelation: "Invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      Invoice_Attachments: {
        Row: {
          filename: string
          id: string
          invoiceId: string
          isPrimaryPdf: boolean
          mimeType: string
          size: number
          storageKey: string
          uploadedAt: string
          uploadedBy: string
        }
        ComputedFields: never
        Insert: {
          filename: string
          id: string
          invoiceId: string
          isPrimaryPdf?: boolean
          mimeType: string
          size: number
          storageKey: string
          uploadedAt?: string
          uploadedBy: string
        }
        Update: {
          filename?: string
          id?: string
          invoiceId?: string
          isPrimaryPdf?: boolean
          mimeType?: string
          size?: number
          storageKey?: string
          uploadedAt?: string
          uploadedBy?: string
        }
        Relationships: [
          {
            foreignKeyName: "Invoice_Attachments_invoiceId_fkey"
            columns: ["invoiceId"]
            isOneToOne: false
            referencedRelation: "Invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Invoice_Attachments_uploadedBy_fkey"
            columns: ["uploadedBy"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      Invoice_LineItems: {
        Row: {
          description: string
          discountPercent: number
          id: string
          invoiceId: string
          lineSubtotal: number
          lineTotal: number
          lineVat: number
          position: number
          productId: string | null
          quantity: number
          taxRateId: string | null
          taxRateSnapshot: number | null
          unitPrice: number
        }
        ComputedFields: never
        Insert: {
          description: string
          discountPercent?: number
          id: string
          invoiceId: string
          lineSubtotal: number
          lineTotal: number
          lineVat: number
          position: number
          productId?: string | null
          quantity: number
          taxRateId?: string | null
          taxRateSnapshot?: number | null
          unitPrice: number
        }
        Update: {
          description?: string
          discountPercent?: number
          id?: string
          invoiceId?: string
          lineSubtotal?: number
          lineTotal?: number
          lineVat?: number
          position?: number
          productId?: string | null
          quantity?: number
          taxRateId?: string | null
          taxRateSnapshot?: number | null
          unitPrice?: number
        }
        Relationships: [
          {
            foreignKeyName: "Invoice_LineItems_invoiceId_fkey"
            columns: ["invoiceId"]
            isOneToOne: false
            referencedRelation: "Invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Invoice_LineItems_productId_fkey"
            columns: ["productId"]
            isOneToOne: false
            referencedRelation: "crm_Products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Invoice_LineItems_taxRateId_fkey"
            columns: ["taxRateId"]
            isOneToOne: false
            referencedRelation: "Invoice_TaxRates"
            referencedColumns: ["id"]
          },
        ]
      }
      Invoice_Payments: {
        Row: {
          amount: number
          createdAt: string
          createdBy: string
          id: string
          invoiceId: string
          method: string | null
          note: string | null
          paidAt: string
          reference: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          createdAt?: string
          createdBy: string
          id: string
          invoiceId: string
          method?: string | null
          note?: string | null
          paidAt: string
          reference?: string | null
        }
        Update: {
          amount?: number
          createdAt?: string
          createdBy?: string
          id?: string
          invoiceId?: string
          method?: string | null
          note?: string | null
          paidAt?: string
          reference?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "Invoice_Payments_createdBy_fkey"
            columns: ["createdBy"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Invoice_Payments_invoiceId_fkey"
            columns: ["invoiceId"]
            isOneToOne: false
            referencedRelation: "Invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      Invoice_Series: {
        Row: {
          active: boolean
          counter: number
          createdAt: string
          currentMonth: number | null
          currentYear: number | null
          id: string
          isDefault: boolean
          name: string
          prefixTemplate: string
          resetPolicy: string
          updatedAt: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          counter?: number
          createdAt?: string
          currentMonth?: number | null
          currentYear?: number | null
          id: string
          isDefault?: boolean
          name: string
          prefixTemplate: string
          resetPolicy?: string
          updatedAt: string
        }
        Update: {
          active?: boolean
          counter?: number
          createdAt?: string
          currentMonth?: number | null
          currentYear?: number | null
          id?: string
          isDefault?: boolean
          name?: string
          prefixTemplate?: string
          resetPolicy?: string
          updatedAt?: string
        }
        Relationships: []
      }
      Invoice_Settings: {
        Row: {
          bankAccount: string | null
          bankName: string | null
          baseCurrency: string
          companyAddress: string | null
          companyCity: string | null
          companyCountry: string | null
          companyEmail: string | null
          companyName: string | null
          companyPhone: string | null
          companyRegNo: string | null
          companyTaxId: string | null
          companyVatId: string | null
          companyWebsite: string | null
          companyZip: string | null
          defaultDueDays: number
          defaultSeriesId: string | null
          defaultTaxRateId: string | null
          footerText: string | null
          iban: string | null
          id: string
          reminderDays: number[] | null
          swift: string | null
          updatedAt: string
        }
        ComputedFields: never
        Insert: {
          bankAccount?: string | null
          bankName?: string | null
          baseCurrency: string
          companyAddress?: string | null
          companyCity?: string | null
          companyCountry?: string | null
          companyEmail?: string | null
          companyName?: string | null
          companyPhone?: string | null
          companyRegNo?: string | null
          companyTaxId?: string | null
          companyVatId?: string | null
          companyWebsite?: string | null
          companyZip?: string | null
          defaultDueDays?: number
          defaultSeriesId?: string | null
          defaultTaxRateId?: string | null
          footerText?: string | null
          iban?: string | null
          id: string
          reminderDays?: number[] | null
          swift?: string | null
          updatedAt: string
        }
        Update: {
          bankAccount?: string | null
          bankName?: string | null
          baseCurrency?: string
          companyAddress?: string | null
          companyCity?: string | null
          companyCountry?: string | null
          companyEmail?: string | null
          companyName?: string | null
          companyPhone?: string | null
          companyRegNo?: string | null
          companyTaxId?: string | null
          companyVatId?: string | null
          companyWebsite?: string | null
          companyZip?: string | null
          defaultDueDays?: number
          defaultSeriesId?: string | null
          defaultTaxRateId?: string | null
          footerText?: string | null
          iban?: string | null
          id?: string
          reminderDays?: number[] | null
          swift?: string | null
          updatedAt?: string
        }
        Relationships: [
          {
            foreignKeyName: "Invoice_Settings_defaultSeriesId_fkey"
            columns: ["defaultSeriesId"]
            isOneToOne: false
            referencedRelation: "Invoice_Series"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Invoice_Settings_defaultTaxRateId_fkey"
            columns: ["defaultTaxRateId"]
            isOneToOne: false
            referencedRelation: "Invoice_TaxRates"
            referencedColumns: ["id"]
          },
        ]
      }
      Invoice_TaxRates: {
        Row: {
          active: boolean
          createdAt: string
          id: string
          isDefault: boolean
          name: string
          rate: number
          updatedAt: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          createdAt?: string
          id: string
          isDefault?: boolean
          name: string
          rate: number
          updatedAt: string
        }
        Update: {
          active?: boolean
          createdAt?: string
          id?: string
          isDefault?: boolean
          name?: string
          rate?: number
          updatedAt?: string
        }
        Relationships: []
      }
      Invoices: {
        Row: {
          accountId: string
          balanceDue: number
          bankAccount: string | null
          bankName: string | null
          baseCurrency: string | null
          billingSnapshot: Json | null
          createdAt: string
          createdBy: string
          currency: string
          discountTotal: number
          dueDate: string | null
          fxRateToBase: number | null
          grandTotal: number
          iban: string | null
          id: string
          internalNotes: string | null
          issueDate: string | null
          lastReminderAt: string | null
          lastReminderDay: number | null
          number: string | null
          numberOverridden: boolean
          originalInvoiceId: string | null
          paidTotal: number
          pdfGeneratedAt: string | null
          pdfLanguage: Database["public"]["Enums"]["Language"] | null
          pdfStorageKey: string | null
          publicNotes: string | null
          reminderCount: number
          remindersPaused: boolean
          search_vector: unknown
          seriesId: string | null
          status: Database["public"]["Enums"]["Invoice_Status"]
          subtotal: number
          swift: string | null
          taxableSupplyDate: string | null
          type: Database["public"]["Enums"]["Invoice_Type"]
          updatedAt: string
          variableSymbol: string | null
          vatTotal: number
        }
        ComputedFields: never
        Insert: {
          accountId: string
          balanceDue?: number
          bankAccount?: string | null
          bankName?: string | null
          baseCurrency?: string | null
          billingSnapshot?: Json | null
          createdAt?: string
          createdBy: string
          currency: string
          discountTotal?: number
          dueDate?: string | null
          fxRateToBase?: number | null
          grandTotal?: number
          iban?: string | null
          id: string
          internalNotes?: string | null
          issueDate?: string | null
          lastReminderAt?: string | null
          lastReminderDay?: number | null
          number?: string | null
          numberOverridden?: boolean
          originalInvoiceId?: string | null
          paidTotal?: number
          pdfGeneratedAt?: string | null
          pdfLanguage?: Database["public"]["Enums"]["Language"] | null
          pdfStorageKey?: string | null
          publicNotes?: string | null
          reminderCount?: number
          remindersPaused?: boolean
          search_vector?: unknown
          seriesId?: string | null
          status?: Database["public"]["Enums"]["Invoice_Status"]
          subtotal?: number
          swift?: string | null
          taxableSupplyDate?: string | null
          type?: Database["public"]["Enums"]["Invoice_Type"]
          updatedAt: string
          variableSymbol?: string | null
          vatTotal?: number
        }
        Update: {
          accountId?: string
          balanceDue?: number
          bankAccount?: string | null
          bankName?: string | null
          baseCurrency?: string | null
          billingSnapshot?: Json | null
          createdAt?: string
          createdBy?: string
          currency?: string
          discountTotal?: number
          dueDate?: string | null
          fxRateToBase?: number | null
          grandTotal?: number
          iban?: string | null
          id?: string
          internalNotes?: string | null
          issueDate?: string | null
          lastReminderAt?: string | null
          lastReminderDay?: number | null
          number?: string | null
          numberOverridden?: boolean
          originalInvoiceId?: string | null
          paidTotal?: number
          pdfGeneratedAt?: string | null
          pdfLanguage?: Database["public"]["Enums"]["Language"] | null
          pdfStorageKey?: string | null
          publicNotes?: string | null
          reminderCount?: number
          remindersPaused?: boolean
          search_vector?: unknown
          seriesId?: string | null
          status?: Database["public"]["Enums"]["Invoice_Status"]
          subtotal?: number
          swift?: string | null
          taxableSupplyDate?: string | null
          type?: Database["public"]["Enums"]["Invoice_Type"]
          updatedAt?: string
          variableSymbol?: string | null
          vatTotal?: number
        }
        Relationships: [
          {
            foreignKeyName: "Invoices_accountId_fkey"
            columns: ["accountId"]
            isOneToOne: false
            referencedRelation: "crm_Accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Invoices_createdBy_fkey"
            columns: ["createdBy"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Invoices_currency_fkey"
            columns: ["currency"]
            isOneToOne: false
            referencedRelation: "Currency"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "Invoices_originalInvoiceId_fkey"
            columns: ["originalInvoiceId"]
            isOneToOne: false
            referencedRelation: "Invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Invoices_seriesId_fkey"
            columns: ["seriesId"]
            isOneToOne: false
            referencedRelation: "Invoice_Series"
            referencedColumns: ["id"]
          },
        ]
      }
      NumberSeries: {
        Row: {
          active: boolean
          counter: number
          createdAt: string
          currentYear: number | null
          id: string
          isDefault: boolean
          name: string
          resetPolicy: Database["public"]["Enums"]["NumberSeries_Reset"]
          scope: string
          template: string
          updatedAt: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          counter?: number
          createdAt?: string
          currentYear?: number | null
          id: string
          isDefault?: boolean
          name: string
          resetPolicy?: Database["public"]["Enums"]["NumberSeries_Reset"]
          scope: string
          template: string
          updatedAt: string
        }
        Update: {
          active?: boolean
          counter?: number
          createdAt?: string
          currentYear?: number | null
          id?: string
          isDefault?: boolean
          name?: string
          resetPolicy?: Database["public"]["Enums"]["NumberSeries_Reset"]
          scope?: string
          template?: string
          updatedAt?: string
        }
        Relationships: []
      }
      OperationsAccessEvent: {
        Row: {
          action: string
          actorId: string
          createdAt: string
          department: string
          id: string
          userId: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actorId: string
          createdAt?: string
          department: string
          id?: string
          userId: string
        }
        Update: {
          action?: string
          actorId?: string
          createdAt?: string
          department?: string
          id?: string
          userId?: string
        }
        Relationships: []
      }
      OperationsCase: {
        Row: {
          caseNumber: number
          details?: Json | null
          createdAt: string
          createdBy: string
          department: string
          description: string
          dueAt: string
          externalRef: string | null
          followUpAt: string | null
          id: string
          ownerId: string | null
          priority: string
          resolution: string | null
          resolvedAt: string | null
          status: string
          title: string
          updatedAt: string
          updatedBy: string
          version: number
          workflow: string
        }
        ComputedFields: never
        Insert: {
          caseNumber?: never
          details?: Json | null
          createdAt?: string
          createdBy: string
          department: string
          description: string
          dueAt: string
          externalRef?: string | null
          followUpAt?: string | null
          id?: string
          ownerId?: string | null
          priority?: string
          resolution?: string | null
          resolvedAt?: string | null
          status?: string
          title: string
          updatedAt: string
          updatedBy: string
          version?: number
          workflow: string
        }
        Update: {
          caseNumber?: never
          details?: Json | null
          createdAt?: string
          createdBy?: string
          department?: string
          description?: string
          dueAt?: string
          externalRef?: string | null
          followUpAt?: string | null
          id?: string
          ownerId?: string | null
          priority?: string
          resolution?: string | null
          resolvedAt?: string | null
          status?: string
          title?: string
          updatedAt?: string
          updatedBy?: string
          version?: number
          workflow?: string
        }
        Relationships: [
          {
            foreignKeyName: "OperationsCase_ownerId_fkey"
            columns: ["ownerId"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      OperationsCaseEvent: {
        Row: {
          action: string
          actorId: string
          caseId: string
          createdAt: string
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actorId: string
          caseId: string
          createdAt?: string
          id?: string
        }
        Update: {
          action?: string
          actorId?: string
          caseId?: string
          createdAt?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "OperationsCaseEvent_caseId_fkey"
            columns: ["caseId"]
            isOneToOne: false
            referencedRelation: "OperationsCase"
            referencedColumns: ["id"]
          },
        ]
      }
      OperationsMembership: {
        Row: {
          department: string
          userId: string
        }
        ComputedFields: never
        Insert: {
          department: string
          userId: string
        }
        Update: {
          department?: string
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "OperationsMembership_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      PluginData: {
        Row: {
          entityId: string
          entityType: string
          id: string
          key: string
          pluginId: string
          updatedAt: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          entityId?: string
          entityType?: string
          id: string
          key: string
          pluginId: string
          updatedAt: string
          value: NonNullable<Json>
        }
        Update: {
          entityId?: string
          entityType?: string
          id?: string
          key?: string
          pluginId?: string
          updatedAt?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      PluginLog: {
        Row: {
          context: Json | null
          createdAt: string
          id: string
          level: string
          message: string
          pluginId: string
        }
        ComputedFields: never
        Insert: {
          context?: Json | null
          createdAt?: string
          id: string
          level: string
          message: string
          pluginId: string
        }
        Update: {
          context?: Json | null
          createdAt?: string
          id?: string
          level?: string
          message?: string
          pluginId?: string
        }
        Relationships: []
      }
      Sections: {
        Row: {
          __v: number
          board: string
          id: string
          position: number | null
          title: string
        }
        ComputedFields: never
        Insert: {
          __v: number
          board: string
          id: string
          position?: number | null
          title: string
        }
        Update: {
          __v?: number
          board?: string
          id?: string
          position?: number | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "Sections_board_fkey"
            columns: ["board"]
            isOneToOne: false
            referencedRelation: "Boards"
            referencedColumns: ["id"]
          },
        ]
      }
      session: {
        Row: {
          createdAt: string
          expiresAt: string
          id: string
          impersonatedBy: string | null
          ipAddress: string | null
          token: string
          updatedAt: string
          userAgent: string | null
          userId: string
        }
        ComputedFields: never
        Insert: {
          createdAt?: string
          expiresAt: string
          id: string
          impersonatedBy?: string | null
          ipAddress?: string | null
          token: string
          updatedAt: string
          userAgent?: string | null
          userId: string
        }
        Update: {
          createdAt?: string
          expiresAt?: string
          id?: string
          impersonatedBy?: string | null
          ipAddress?: string | null
          token?: string
          updatedAt?: string
          userAgent?: string | null
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_userId_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      SupabaseIdentity: {
        Row: {
          authUserId: string
          userId: string
        }
        ComputedFields: never
        Insert: {
          authUserId: string
          userId: string
        }
        Update: {
          authUserId?: string
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "SupabaseIdentity_userId_fkey"
            columns: ["userId"]
            isOneToOne: true
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      systemServices: {
        Row: {
          __v: number
          description: string | null
          id: string
          name: string
          serviceId: string | null
          serviceKey: string | null
          servicePassword: string | null
          servicePort: string | null
          serviceUrl: string | null
        }
        ComputedFields: never
        Insert: {
          __v: number
          description?: string | null
          id: string
          name: string
          serviceId?: string | null
          serviceKey?: string | null
          servicePassword?: string | null
          servicePort?: string | null
          serviceUrl?: string | null
        }
        Update: {
          __v?: number
          description?: string | null
          id?: string
          name?: string
          serviceId?: string | null
          serviceKey?: string | null
          servicePassword?: string | null
          servicePort?: string | null
          serviceUrl?: string | null
        }
        Relationships: []
      }
      TargetsToTargetLists: {
        Row: {
          target_id: string
          target_list_id: string
        }
        ComputedFields: never
        Insert: {
          target_id: string
          target_list_id: string
        }
        Update: {
          target_id?: string
          target_list_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "TargetsToTargetLists_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "crm_Targets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "TargetsToTargetLists_target_list_id_fkey"
            columns: ["target_list_id"]
            isOneToOne: false
            referencedRelation: "crm_TargetLists"
            referencedColumns: ["id"]
          },
        ]
      }
      Tasks: {
        Row: {
          __v: number
          content: string | null
          createdAt: string | null
          createdBy: string | null
          dueDateAt: string | null
          id: string
          lastEditedAt: string | null
          likes: number | null
          position: number
          priority: string
          section: string | null
          tags: Json | null
          taskStatus: Database["public"]["Enums"]["taskStatus"] | null
          title: string
          updatedAt: string | null
          updatedBy: string | null
          user: string | null
        }
        ComputedFields: never
        Insert: {
          __v: number
          content?: string | null
          createdAt?: string | null
          createdBy?: string | null
          dueDateAt?: string | null
          id: string
          lastEditedAt?: string | null
          likes?: number | null
          position: number
          priority: string
          section?: string | null
          tags?: Json | null
          taskStatus?: Database["public"]["Enums"]["taskStatus"] | null
          title: string
          updatedAt?: string | null
          updatedBy?: string | null
          user?: string | null
        }
        Update: {
          __v?: number
          content?: string | null
          createdAt?: string | null
          createdBy?: string | null
          dueDateAt?: string | null
          id?: string
          lastEditedAt?: string | null
          likes?: number | null
          position?: number
          priority?: string
          section?: string | null
          tags?: Json | null
          taskStatus?: Database["public"]["Enums"]["taskStatus"] | null
          title?: string
          updatedAt?: string | null
          updatedBy?: string | null
          user?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "Tasks_section_fkey"
            columns: ["section"]
            isOneToOne: false
            referencedRelation: "Sections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "Tasks_user_fkey"
            columns: ["user"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      tasksComments: {
        Row: {
          __v: number
          assigned_crm_account_task: string | null
          comment: string
          createdAt: string
          id: string
          task: string | null
          user: string
        }
        ComputedFields: never
        Insert: {
          __v: number
          assigned_crm_account_task?: string | null
          comment: string
          createdAt?: string
          id: string
          task?: string | null
          user: string
        }
        Update: {
          __v?: number
          assigned_crm_account_task?: string | null
          comment?: string
          createdAt?: string
          id?: string
          task?: string | null
          user?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasksComments_assigned_crm_account_task_fkey"
            columns: ["assigned_crm_account_task"]
            isOneToOne: false
            referencedRelation: "crm_Accounts_Tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasksComments_task_fkey"
            columns: ["task"]
            isOneToOne: false
            referencedRelation: "Tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasksComments_user_fkey"
            columns: ["user"]
            isOneToOne: false
            referencedRelation: "Users"
            referencedColumns: ["id"]
          },
        ]
      }
      TodoList: {
        Row: {
          createdAt: string
          description: string
          id: string
          title: string
          url: string
          user: string
        }
        ComputedFields: never
        Insert: {
          createdAt: string
          description: string
          id: string
          title: string
          url: string
          user: string
        }
        Update: {
          createdAt?: string
          description?: string
          id?: string
          title?: string
          url?: string
          user?: string
        }
        Relationships: []
      }
      Users: {
        Row: {
          __v: number
          account_name: string | null
          avatar: string | null
          banExpires: string | null
          banned: boolean
          banReason: string | null
          created_on: string
          email: string
          emailVerified: boolean
          id: string
          image: string | null
          lastLoginAt: string | null
          name: string | null
          partnerAccountId: string | null
          password: string | null
          role: Database["public"]["Enums"]["AppRole"]
          updated_at: string | null
          userLanguage: Database["public"]["Enums"]["Language"]
          username: string | null
          userStatus: Database["public"]["Enums"]["ActiveStatus"]
        }
        ComputedFields: never
        Insert: {
          __v?: number
          account_name?: string | null
          avatar?: string | null
          banExpires?: string | null
          banned?: boolean
          banReason?: string | null
          created_on?: string
          email: string
          emailVerified?: boolean
          id: string
          image?: string | null
          lastLoginAt?: string | null
          name?: string | null
          partnerAccountId?: string | null
          password?: string | null
          role?: Database["public"]["Enums"]["AppRole"]
          updated_at?: string | null
          userLanguage?: Database["public"]["Enums"]["Language"]
          username?: string | null
          userStatus?: Database["public"]["Enums"]["ActiveStatus"]
        }
        Update: {
          __v?: number
          account_name?: string | null
          avatar?: string | null
          banExpires?: string | null
          banned?: boolean
          banReason?: string | null
          created_on?: string
          email?: string
          emailVerified?: boolean
          id?: string
          image?: string | null
          lastLoginAt?: string | null
          name?: string | null
          partnerAccountId?: string | null
          password?: string | null
          role?: Database["public"]["Enums"]["AppRole"]
          updated_at?: string | null
          userLanguage?: Database["public"]["Enums"]["Language"]
          username?: string | null
          userStatus?: Database["public"]["Enums"]["ActiveStatus"]
        }
        Relationships: [
          {
            foreignKeyName: "Users_partnerAccountId_fkey"
            columns: ["partnerAccountId"]
            isOneToOne: false
            referencedRelation: "crm_Accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      verification: {
        Row: {
          createdAt: string | null
          expiresAt: string
          id: string
          identifier: string
          updatedAt: string | null
          value: string
        }
        ComputedFields: never
        Insert: {
          createdAt?: string | null
          expiresAt: string
          id: string
          identifier: string
          updatedAt?: string | null
          value: string
        }
        Update: {
          createdAt?: string | null
          expiresAt?: string
          id?: string
          identifier?: string
          updatedAt?: string | null
          value?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      crm_add_employee: { Args: { payload: Json }; Returns: undefined }
      crm_case_people: { Args: { ids: string[] }; Returns: Json }
      crm_save_work: { Args: { payload: Json }; Returns: string }
      crm_desk_preferences: { Args: { team:string; scope?:string; settings?:Json }; Returns:Json }
      crm_import_order_dimensions: { Args: { records:Json }; Returns:number }
      crm_sales_breakdown: { Args: { payload:Json }; Returns:Json }
      crm_sales_report: { Args: { team:string; iso:string; span:number; goal?:number }; Returns:Json }
      crm_department_admin: { Args: { payload:Json }; Returns:Json }
      crm_hr_action: { Args: { op:string; payload:Json }; Returns:Json }
      crm_create_case: { Args: { payload: Json }; Returns: string }
      crm_list_memberships: { Args: Record<PropertyKey, never>; Returns: Json }
      crm_set_membership: { Args: { payload: Json }; Returns: undefined }
      crm_staff_context: { Args: Record<PropertyKey, never>; Returns: Json }
      crm_update_case: { Args: { payload: Json }; Returns: undefined }
      crm_workload: { Args: Record<PropertyKey, never>; Returns: Json }
    }
    Enums: {
      ActiveStatus: "ACTIVE" | "INACTIVE" | "PENDING"
      ApiKeyProvider: "OPENAI" | "FIRECRAWL" | "ANTHROPIC" | "GROQ"
      ApiKeyScope: "SYSTEM" | "USER"
      AppRole: "user" | "manager" | "admin" | "partner"
      CalendarProvider: "google"
      crm_AccountProduct_Status: "ACTIVE" | "EXPIRED" | "CANCELLED" | "PENDING"
      crm_Activity_Status: "scheduled" | "completed" | "cancelled"
      crm_Activity_Type: "call" | "meeting" | "note" | "email" | "visit"
      crm_Approval_Status: "NONE" | "PENDING" | "APPROVED" | "REJECTED"
      crm_AuditLog_Action:
        | "created"
        | "updated"
        | "deleted"
        | "restored"
        | "relation_added"
        | "relation_removed"
        | "installed"
        | "uninstalled"
        | "enabled"
        | "disabled"
        | "settings_changed"
        | "upgraded"
        | "imported"
        | "cancelled"
      crm_Billing_Period: "MONTHLY" | "QUARTERLY" | "ANNUALLY" | "ONE_TIME"
      crm_Contracts_Status: "NOTSTARTED" | "INPROGRESS" | "SIGNED"
      crm_Discount_Type: "PERCENTAGE" | "FIXED"
      crm_Enrichment_Status:
        | "PENDING"
        | "RUNNING"
        | "COMPLETED"
        | "FAILED"
        | "SKIPPED"
      crm_Opportunity_Status: "ACTIVE" | "INACTIVE" | "PENDING" | "CLOSED"
      crm_Order_Source: "CRM" | "EXTERNAL"
      crm_Order_Status:
        | "DRAFT"
        | "PENDING_APPROVAL"
        | "READY"
        | "SENT"
        | "CONFIRMED"
        | "DELIVERED"
        | "INVOICED"
        | "PAID"
        | "CANCELLED"
        | "SYNC_FAILED"
      crm_PriceList_Source: "CRM" | "EXTERNAL"
      crm_PriceRule_Base: "LIST_PRICE" | "COST" | "PRICE_LIST"
      crm_PriceRule_Compute: "FIXED" | "PERCENTAGE" | "FORMULA"
      crm_PriceRule_Target: "ALL" | "CATEGORY" | "PRODUCT"
      crm_Product_Source: "CRM" | "EXTERNAL"
      crm_Product_Status: "DRAFT" | "ACTIVE" | "ARCHIVED"
      crm_Product_Type: "PRODUCT" | "SERVICE"
      DocumentProcessingStatus: "PENDING" | "PROCESSING" | "READY" | "FAILED"
      DocumentSystemType: "RECEIPT" | "CONTRACT" | "OFFER" | "OTHER"
      EmailFolder: "INBOX" | "SENT"
      ExchangeRateSource: "MANUAL" | "ECB"
      Invoice_Status:
        | "DRAFT"
        | "ISSUED"
        | "SENT"
        | "PARTIALLY_PAID"
        | "PAID"
        | "OVERDUE"
        | "CANCELLED"
        | "DISPUTED"
        | "REFUNDED"
        | "WRITTEN_OFF"
      Invoice_Type: "INVOICE" | "CREDIT_NOTE" | "PROFORMA"
      Language: "cz" | "en" | "de" | "uk" | "nb" | "ar" | "sv"
      NumberSeries_Reset: "YEARLY" | "NEVER"
      PluginStatus: "ENABLED" | "DISABLED"
      taskStatus: "ACTIVE" | "PENDING" | "COMPLETE"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      ActiveStatus: ["ACTIVE", "INACTIVE", "PENDING"],
      ApiKeyProvider: ["OPENAI", "FIRECRAWL", "ANTHROPIC", "GROQ"],
      ApiKeyScope: ["SYSTEM", "USER"],
      AppRole: ["user", "manager", "admin", "partner"],
      CalendarProvider: ["google"],
      crm_AccountProduct_Status: ["ACTIVE", "EXPIRED", "CANCELLED", "PENDING"],
      crm_Activity_Status: ["scheduled", "completed", "cancelled"],
      crm_Activity_Type: ["call", "meeting", "note", "email", "visit"],
      crm_Approval_Status: ["NONE", "PENDING", "APPROVED", "REJECTED"],
      crm_AuditLog_Action: [
        "created",
        "updated",
        "deleted",
        "restored",
        "relation_added",
        "relation_removed",
        "installed",
        "uninstalled",
        "enabled",
        "disabled",
        "settings_changed",
        "upgraded",
        "imported",
        "cancelled",
      ],
      crm_Billing_Period: ["MONTHLY", "QUARTERLY", "ANNUALLY", "ONE_TIME"],
      crm_Contracts_Status: ["NOTSTARTED", "INPROGRESS", "SIGNED"],
      crm_Discount_Type: ["PERCENTAGE", "FIXED"],
      crm_Enrichment_Status: [
        "PENDING",
        "RUNNING",
        "COMPLETED",
        "FAILED",
        "SKIPPED",
      ],
      crm_Opportunity_Status: ["ACTIVE", "INACTIVE", "PENDING", "CLOSED"],
      crm_Order_Source: ["CRM", "EXTERNAL"],
      crm_Order_Status: [
        "DRAFT",
        "PENDING_APPROVAL",
        "READY",
        "SENT",
        "CONFIRMED",
        "DELIVERED",
        "INVOICED",
        "PAID",
        "CANCELLED",
        "SYNC_FAILED",
      ],
      crm_PriceList_Source: ["CRM", "EXTERNAL"],
      crm_PriceRule_Base: ["LIST_PRICE", "COST", "PRICE_LIST"],
      crm_PriceRule_Compute: ["FIXED", "PERCENTAGE", "FORMULA"],
      crm_PriceRule_Target: ["ALL", "CATEGORY", "PRODUCT"],
      crm_Product_Source: ["CRM", "EXTERNAL"],
      crm_Product_Status: ["DRAFT", "ACTIVE", "ARCHIVED"],
      crm_Product_Type: ["PRODUCT", "SERVICE"],
      DocumentProcessingStatus: ["PENDING", "PROCESSING", "READY", "FAILED"],
      DocumentSystemType: ["RECEIPT", "CONTRACT", "OFFER", "OTHER"],
      EmailFolder: ["INBOX", "SENT"],
      ExchangeRateSource: ["MANUAL", "ECB"],
      Invoice_Status: [
        "DRAFT",
        "ISSUED",
        "SENT",
        "PARTIALLY_PAID",
        "PAID",
        "OVERDUE",
        "CANCELLED",
        "DISPUTED",
        "REFUNDED",
        "WRITTEN_OFF",
      ],
      Invoice_Type: ["INVOICE", "CREDIT_NOTE", "PROFORMA"],
      Language: ["cz", "en", "de", "uk", "nb", "ar", "sv"],
      NumberSeries_Reset: ["YEARLY", "NEVER"],
      PluginStatus: ["ENABLED", "DISABLED"],
      taskStatus: ["ACTIVE", "PENDING", "COMPLETE"],
    },
  },
} as const

