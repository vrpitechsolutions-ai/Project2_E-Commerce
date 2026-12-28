# Support Ledger

## Team lead ke liye: flow
1. Sidebar mein Support Ledger par click karne se page khulta hai.
2. Tabs, priority, search aur pagination se tickets filter hote hain.
3. Ticket par click se chat khulti hai: reply, file attach, escalate, call, email, print.
4. New Ticket se ticket banta hai. Audit Log mein create, escalate aur reply dikhte hain.

## Files
- pages/SupportLedgerPage.tsx: page aur state
- components/TicketList.tsx: table aur filters
- components/TicketChat.tsx: ticket detail aur chat
- src/components/ui/Modal.tsx: popup
- services/supportService.ts: backend se judne wali jagah
- data.ts: types aur dummy data

## Backend ke liye: API (proposed)
| Method | URL | Request | Response |
|---|---|---|---|
| GET | /api/tickets | - | Ticket[] |
| POST | /api/tickets | subject, category, priority | Ticket |
| PATCH | /api/tickets/:id/escalate | - | 204 |
| GET | /api/tickets/:id/messages | - | Message[] |
| POST | /api/tickets/:id/messages | multipart: text, file | 201 |
| GET | /api/audit-log | - | string[] |

- Types data.ts mein hain (Java DTO ke fields yahi rakho).
- Ticket id mein # hai, URL mein encodeURIComponent(id) use karo.
- Abhi filter aur pagination frontend mein hai. Data zyada ho to query params se server par le jao.
- Auth, validation aur error handling backend jodte waqt add karni hai.
- Data memory mein hai, page reload par reset ho jata hai.
