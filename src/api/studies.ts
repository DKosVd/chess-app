import { request, requestText } from '@/lib/api';




export type StudyRole = 'owner' | 'viewer';

export type StudyScope = 'owned' | 'shared';


export interface StudyShare {
  active: boolean;
  createdAt: string | null;
  expiresAt?: string | null;
}

export interface StudyOwner {
  name: string;
}


export interface StudyCard {
  id: string;
  title: string;
  emoji: string;
  updatedAt: string;
  role: StudyRole;
  owner?: StudyOwner;
  
  share?: StudyShare;
}

export interface StudyPage {
  items: StudyCard[];
  page: number;
  perPage: number;
  total: number;
  pages: number;
}


export interface StudyMoveNode {
  san: string;
  uci: string;
  ply: number;
  comment?: string | null;
  glyphs?: number[];
  clock?: number | null;
  children: StudyMoveNode[];
}


export interface StudyTree {
  root: {
    fen: string;
    comment?: string | null;
    children: StudyMoveNode[];
  };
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

export interface StudyShareLink {
  url: string;
  token: string;
  createdAt: string;
  expiresAt: string;
}

export interface StudyMember {
  id: string;
  name: string;
  avatarUrl: string | null;
  joinedAt: string;
}

export interface StudyMemberPage {
  items: StudyMember[];
  total: number;
}

export interface StudyJoinResult {
  studyId: string;
  joined?: boolean;
  alreadyMember?: boolean;
}

export interface StudyEmojiList {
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

  
  async share(id: string): Promise<StudyShareLink> {
    return request<StudyShareLink>(`/studies/${id}/share`, {
      method: 'POST',
      headers: { 'Idempotency-Key': requestId() },
    });
  },

  
  async revokeShare(id: string): Promise<void> {
    await request<void>(`/studies/${id}/share`, { method: 'DELETE' });
  },

  
  async members(id: string): Promise<StudyMemberPage> {
    return request<StudyMemberPage>(`/studies/${id}/members`);
  },

  
  async removeMember(id: string, userId: string): Promise<void> {
    await request<void>(`/studies/${id}/members/${userId}`, { method: 'DELETE' });
  },

  
  async join(token: string): Promise<StudyJoinResult> {
    return request<StudyJoinResult>(`/shared/${token}/join`, { method: 'POST' });
  },

  
  async emojis(): Promise<StudyEmojiList> {
    return request<StudyEmojiList>('/meta/emojis');
  },
};
