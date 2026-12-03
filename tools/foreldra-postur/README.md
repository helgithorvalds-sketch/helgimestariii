# Póstherferð: SVIF fyrir verðandi foreldra

Three emails to the companies in "Svif foreldrar" (`companies`, `lead_source = "foreldrabok"`), sent
from Helgi's Gmail, one thread per company. This folder holds the texts and the list builder; the
person or agent running the campaign sends through Gmail and logs every send and reply in the CRM.

No email addresses live in this repo. `herferd.py listi` writes the list to `out/` (git-ignored).

## The three emails

| | When | Who | How |
|---|---|---|---|
| Póstur 1 | day 0 | everyone on the list | new thread, subject `Nýtt markaðskerfi fyrir {nafn í þolfalli} til að ná til verðandi foreldra` |
| Póstur 2 | the next working day | no reply yet | reply in the same thread |
| Póstur 3 | 3 working days after póstur 2 | still no reply | reply in the same thread, the last one |

Texts: `postur_1/2/3` in `herferd.py`. Two things in póstur 1 follow the company: what it offers
("mörg fyrirtæki sem bjóða upp á …", from its category, or from its sector when it is in more than
two categories; `BJODA_FLOKKUR` and `BJODA_GEIRI`) and the closing words of that paragraph
(`vorur`, `thjonusta`, `blandad`). The emails call the booklet "afsláttarbók", not "bæklingur".
Preview any company: `python3 tools/foreldra-postur/herferd.py syna "Brosið tannlæknastofa"` (`--html` for the HTML body).

What the emails may and may not say is set by the Svif site (svif.is/foreldrar): the booklet is a
gift from friends and family, sent home to expecting parents, free for both; at most three companies
in a category; no prices; and no promise that companies see parents' addresses.

## Who is on the list

`python3 tools/foreldra-postur/herferd.py listi` reads the CRM and writes `out/sendingalisti.json` and `.csv`.
One row per company (the rows of one company share `Lykill:` in `pitch`). Left out: companies with no
email, public bodies and associations (`Tegund: Samtök/opinbert`), placeholder addresses, a second
company on an address already used, anyone marked rejected, and companies that are already in a SVIF
booklet or in talks about one (the "Svif fyrirtæki" list, rows marked registered in SVIF, and the
homeowner booklet's companies in `I_HUSEIGENDABAEKLINGI`). The list is ordered so the companies
most tied to having a baby (`tenging: Sterk`) go first.

## Running a day

Nothing is sent until Helgi has said go for that day's batch.

1. **Replies first.** Search Gmail for `subject:"Nýtt markaðskerfi fyrir" subject:"verðandi foreldra" -from:me`
   and for bounces (`from:mailer-daemon`), newer than the last run. Read each thread in full
   (`get_thread`) and take addresses from there, never from search previews. Sort each into:
   `já` (interested or wants a call), `spurning`, `nei`, `sjálfvirkt svar` (out of office: not a
   reply, the sequence continues) or `skilaði sér ekki` (bounce: stop, note the address is dead).
2. **Log replies in the CRM**, so the "Póstherferð" section on the Svif foreldrar page shows the same
   things the Svif fyrirtæki page shows for a reply. For each real reply:
   - `communications` (one row, on the company's first row): `channel "email"`, `direction "inbound"`,
     the subject, `occurred_at`, `source_ref "foreldrar:svar:<gmail message id>"`, and as `body` what
     they said: their own words, without the quoted original, the signature block or disclaimers.
     A later reply in the same thread is a new row.
   - On every row of that company (`company_ids` in the list):
     - `owner`: the person who replied, with their title if the signature gives one
       ("Arnar Þorsteinsson, forstjóri"). Do not overwrite an owner that is already there; add the
       person to `contacts` instead.
     - `contacts` (json list of `{id, name, phone, email}`): the person who replied and everyone
       they cc'd or named as the right contact, each with the phone number and address from the
       thread. Take addresses from the thread itself, never from search previews.
     - `phone`: only if the company has none; a direct line goes on the contact.
     - `last_call_outcome`: `interested` for já (wants to hear more, proposes a call or a time),
       `call_again` for spyr (asks about price, numbers, how it works), `rejected` for nei.
       These are the Já / Spyr / Nei pills on the page; Helgi can change them there.
   - A bounce is a row with `source_ref "foreldrar:skil:<gmail message id>"` and nothing else.
   A company that has answered anything real, or been called, gets no further automatic email.
   - A company that is interested or asking also gets `svif_valid = true` on the one row whose category
     fits it best. Those rows make up the "Bæklingurinn" section at the top of the page: the booklet's
     line-up by sector and category, with the Já / Spyr pill, contacts and notes, and a count against
     the three places each category has. Helgi can move a company by unticking it and ticking another
     category further down the page. Terms discussed on a call go in `notes` on all the company's rows.
3. **Follow-ups.** Póstur 2 to companies whose póstur 1 is at least one working day old, and póstur 3
   to those whose póstur 2 is at least three working days old, in both cases only with no inbound
   row and no bounce. Send as a reply to the previous message so it lands in the same thread.
   The list comes from what is logged: `python3 tools/foreldra-postur/herferd.py eftirfylgni --postur 2`
   (or `3`) writes `out/postur-N.json` with the address, the thread and message to reply to, and the
   body for each company. Log the sends afterwards with `skra.py --postur N --sending out/postur-N.json`,
   and replies with `svor.py`.
4. **New first emails**, from the top of the list, to companies with no `foreldrar:1:` row yet.
5. **Log every send**: a `communications` row (`channel "email"`, `direction "outbound"`, subject,
   `body "Póstur N í foreldraherferð"`, `source_ref "foreldrar:N:<gmail thread id>:<gmail message id>"`),
   and for póstur 1 also `companies.email_sent_at` on all the company's rows. Log right after each
   send, so a run that stops halfway can be continued without sending anything twice.
6. **Report to Helgi**: how many of each email went out, how many replies of each kind, and the
   replies themselves with the company, the person and what they said. Já and spurning need him.

Limits: keep a day under about 450 emails in total (Gmail's daily cap for the account is 500, and
going over it locks sending for a day). Follow-ups come before new first emails. Send only on
working days, and space the sends out rather than firing them all at once.

Where a company stands is always read from `communications` (the `foreldrar:` rows), not from memory:

```sql
select c.name,
       max(m.occurred_at) filter (where m.source_ref like 'foreldrar:1:%')    as postur_1,
       max(m.occurred_at) filter (where m.source_ref like 'foreldrar:2:%')    as postur_2,
       max(m.occurred_at) filter (where m.source_ref like 'foreldrar:3:%')    as postur_3,
       max(m.occurred_at) filter (where m.source_ref like 'foreldrar:svar:%') as svar
from companies c join communications m on m.company_id = c.id
where c.lead_source = 'foreldrabok' and m.source_ref like 'foreldrar:%'
group by c.name order by 2;
```
