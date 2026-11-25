import { request, requestText } from '@/lib/api';




export type StudyRole = 'owner' | 'viewer';

export type StudyScope = 'owned' | 'shared';


export interface StudyShare {
  active: boolean;
  createdAt?: string | null;
  expiresAt?: string | null;
}

export interface StudyOwner {
  name: string;
}


export interface StudyListItem {
  id: string;
  title: string;
  
  description?: string | null;
  emoji: string;
  updatedAt: string;
  role: StudyRole;
  owner: StudyOwner;
  
  share?: StudyShare;
}

export interface StudyPage {
  items: StudyListItem[];
  page: number;
  perPage: number;
  total: number;
  pages: number;
}


export interface StudyNode {
  fen: string;
  san?: string | null;
  uci?: string | null;
  comment?: string | null;
  children: StudyNode[];
}


export interface StudyTree {
  root: StudyNode;
}

export interface StudyPermissions {
  canEdit: boolean;
  canDelete: boolean;
  canExport: boolean;
  canShare: boolean;
  canManageMembers: boolean;
}

export interface StudyDetail {
  id: string;
  title: string;
  description: string;
  emoji: string;
  startFen: string;
  tree: StudyTree;
  owner: StudyOwner;
  role: StudyRole;
  membersCount: number;
  version: number;
  updatedAt: string;
  permissions: StudyPermissions;
  
  share?: StudyShare;
}

export interface StudyCreateInput {
  title: string;
  description: string;
  pgn: string;
  emoji: string;
}

export interface StudyUpdateInput {
  title?: string;
  description?: string;
  emoji?: string;
}

export interface StudyShareResponse {
  url: string;
  token: string;
  createdAt: string;
  expiresAt: string;
}

export interface StudyMemberItem {
  id: string;
  name: string;
  avatarUrl: string | null;
  joinedAt: string;
}

export interface StudyMembersResponse {
  items: StudyMemberItem[];
  total: number;
}

export interface StudyRemovedMemberItem extends StudyMemberItem {
  removedAt: string;
}

export interface StudyRemovedMembersResponse {
  items: StudyRemovedMemberItem[];
  total: number;
}

export interface StudyJoinResult {
  studyId: string;
  joined?: boolean;
  alreadyMember?: boolean;
}

export interface EmojiListResponse {
  version: number;
  items: string[];
}


function requestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}


function matchVersion(version: number): string {
  return `"${version}"`;
}

export const studiesApi = {
  
  async list(scope: StudyScope, page: number, perPage: number): Promise<StudyPage> {
    const query = new URLSearchParams({
      scope,
      page: String(page),
      perPage: String(perPage),
    });
    return request<StudyPage>(`/studies?${query.toString()}`);
  },

  
  async create(input: StudyCreateInput): Promise<StudyDetail> {
    return request<StudyDetail>('/studies', {
      method: 'POST',
      body: input,
      headers: { 'Idempotency-Key': requestId() },
    });
  },

  
  async get(id: string): Promise<StudyDetail> {
    return request<StudyDetail>(`/studies/${id}`);
  },

  
  async update(id: string, input: StudyUpdateInput, version: number): Promise<StudyDetail> {
    return request<StudyDetail>(`/studies/${id}`, {
      method: 'PATCH',
      body: input,
      headers: { 'If-Match': matchVersion(version) },
    });
  },

  
  async replacePgn(id: string, pgn: string, version: number): Promise<StudyDetail> {
    return request<StudyDetail>(`/studies/${id}/pgn`, {
      method: 'PUT',
      body: { pgn },
      headers: { 'If-Match': matchVersion(version) },
    });
  },

  
  async remove(id: string): Promise<void> {
    await request<void>(`/studies/${id}`, { method: 'DELETE' });
  },

  
  async pgn(id: string): Promise<string> {
    return requestText(`/studies/${id}/pgn`);
  },

  
  async share(id: string): Promise<StudyShareResponse> {
    return request<StudyShareResponse>(`/studies/${id}/share`, {
      method: 'POST',
      headers: { 'Idempotency-Key': requestId() },
    });
  },

  
  async revokeShare(id: string): Promise<void> {
    await request<void>(`/studies/${id}/share`, { method: 'DELETE' });
  },

  
  async members(id: string): Promise<StudyMembersResponse> {
    return request<StudyMembersResponse>(`/studies/${id}/members`);
  },

  
  async removedMembers(id: string): Promise<StudyRemovedMembersResponse> {
    return request<StudyRemovedMembersResponse>(`/studies/${id}/members/removed`);
  },

  
  async removeMember(id: string, userId: string): Promise<void> {
    await request<void>(`/studies/${id}/members/${userId}`, { method: 'DELETE' });
  },

  
  async restoreMember(id: string, userId: string): Promise<void> {
    await request<void>(`/studies/${id}/members/${userId}/restore`, { method: 'POST' });
  },

  
  async join(token: string): Promise<StudyJoinResult> {
    return request<StudyJoinResult>(`/shared/${token}/join`, { method: 'POST' });
  },

  
  async emojis(): Promise<EmojiListResponse> {
    return request<EmojiListResponse>('/meta/emojis');
  },
};
