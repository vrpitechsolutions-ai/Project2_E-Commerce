export type Message = { from: 'me' | 'them'; time: string; text: string; file?: { name: string; size: string; url?: string } };
export type Contact = {
  id: string; name: string; role: string; tag: string; time: string; preview: string;
  unread: number; photo?: string; online: boolean; archived: boolean; messages: Message[];
};

const simple = (id: string, name: string, tag: string, time: string, preview: string, online = false): Contact => ({
  id, name, tag, time, preview, online, role: 'Concierge', unread: 0, archived: false,
  messages: [{ from: 'them', time, text: preview }],
});

export const contacts: Contact[] = [
  {
    id: 'elena', name: 'Elena Vance', role: 'Senior banker', tag: 'Private banking', time: 'Just now',
    preview: 'The overseas wire transfer of $120,000', unread: 2, online: true, archived: false,
    messages: [
      { from: 'them', time: '14:22', text: 'Good afternoon, Mr. Singhania. I have reviewed the liquidity sweep schedule for your Swiss Escrow account. All dual-authorization requirements have been satisfied on our end.' },
      { from: 'me', time: '14:25', text: 'Thank you Elena. Please confirm if the zero-fee foreign exchange markup on the EUR tranche is locked in for the Geneva property acquisition.' },
      { from: 'them', time: '14:28', text: 'Confirmed. The Treasury desk locked your spot rate at 89.42 INR with no spread surcharge under your Private Tier #8821 agreement. I have attached the official Sovereign Execution Slip below.', file: { name: 'Sovereign_FX_Execution_Slip_EUR_8821.pdf', size: '1.8 MB', url: '/Sovereign_FX_Execution_Slip_EUR_8821.pdf' } },
      { from: 'me', time: '14:30', text: 'Excellent. Proceed with the first milestone disbursement of €450,000 immediately.' },
    ],
  },
  simple('marcus', 'Marcus Thorne', 'Aviation & travel', '14m ago', 'Your private charter Gulfstream G650 slot at…', true),
  simple('aria', 'Aria Chen', 'Art custody', 'Yesterday', "Sotheby's autumn contemporary catalog…"),
  simple('devon', 'Devon Sterling', 'Regulatory', '24 Oct', 'Annual Form 15CA/CB documentation submitted…'),
];

export const slots = ['10:30 AM IST', '02:00 PM IST', '04:30 PM IST', '08:00 PM (Geneva)'];
export const quickActions = ['Authorize ₹ disbursement', 'Request video briefing', 'Send documents'];