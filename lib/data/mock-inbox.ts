/* ── Push — Mock Inbox Conversations (Dashboard Inbox card) ──────────────── */

export type MockConversation = {
  id: string;
  creatorName: string;
  creatorHandle: string;
  initials: string; // 2-letter avatar fallback (BS, SB, AM, CY, CL)
  active: boolean; // first 2 are active (recent unread); rest are ghost (read/older)
  unreadCount: number; // 0 when not active
  lastMessagePreview: string;
  lastMessageAt: string; // ISO
};

export const MOCK_CONVERSATIONS: MockConversation[] = [
  {
    id: 'inbox-001',
    creatorName: 'Bea Sanders',
    creatorHandle: '@bea.sanders',
    initials: 'BS',
    active: true,
    unreadCount: 2,
    lastMessagePreview: 'Just posted the morning reel — let me know what you think!',
    lastMessageAt: '2026-04-30T18:42:00Z',
  },
  {
    id: 'inbox-002',
    creatorName: 'Sam Bly',
    creatorHandle: '@sam.bly',
    initials: 'SB',
    active: true,
    unreadCount: 1,
    lastMessagePreview: 'Confirmed the Saturday brunch slot. Sending the proof draft tonight.',
    lastMessageAt: '2026-04-30T16:18:00Z',
  },
  {
    id: 'inbox-003',
    creatorName: 'Ava Martin',
    creatorHandle: '@ava.martin',
    initials: 'AM',
    active: false,
    unreadCount: 0,
    lastMessagePreview: 'Thanks for the quick approval — going live now.',
    lastMessageAt: '2026-04-29T11:05:00Z',
  },
  {
    id: 'inbox-004',
    creatorName: 'Carter Yang',
    creatorHandle: '@carter.yang',
    initials: 'CY',
    active: false,
    unreadCount: 0,
    lastMessagePreview: 'Pickup confirmed. Will tag the location in the story caption.',
    lastMessageAt: '2026-04-28T15:30:00Z',
  },
  {
    id: 'inbox-005',
    creatorName: 'Cleo Lin',
    creatorHandle: '@cleo.lin',
    initials: 'CL',
    active: false,
    unreadCount: 0,
    lastMessagePreview: 'Rescheduled to Tuesday — works on your side?',
    lastMessageAt: '2026-04-27T09:12:00Z',
  },
];

export function getMockInboxConversations(): MockConversation[] {
  return MOCK_CONVERSATIONS;
}
