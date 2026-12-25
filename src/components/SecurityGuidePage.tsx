import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';

const GUIDE_EDITORIAL_IMG = '/src/assets/images/guide_editorial_glass_1798180754788.jpg';

interface GuideTopic {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  overview: string;
  warningSigns: string[];
  actions: string[];
}

const GUIDE_TOPICS: GuideTopic[] = [
  {
    id: 'phishing',
    number: '01',
    title: 'How to recognize phishing messages',
    subtitle: 'SMS, email, and chat attempts designed to steal credentials or money',
    overview:
      'Phishing messages imitate trusted banks, delivery services, employers, or government agencies. Their goal is to trigger urgency so you act before verifying who actually sent the message.',
    warningSigns: [
      'Urgent threats of account suspension, fines, or lost deliveries within hours.',
      'Sender domains that subtly misspell known brands or use unrelated free email accounts.',
      'Requests for one-time passcodes (OTP), passwords, or full card details via reply or link.',
      'Generic greetings such as "Dear Valued Customer" instead of your real name.',
    ],
    actions: [
      'Pause and avoid clicking embedded links or downloading unexpected attachments.',
      'Open the official app or type the organization website directly in your browser.',
      'Contact the organization using a phone number printed on your card or official statement.',
    ],
  },
  {
    id: 'jobs',
    number: '02',
    title: 'How to identify fake job offers',
    subtitle: 'Spotting recruitment scams and advance-fee employment traps',
    overview:
      'Fraudulent recruiters often advertise effortless remote roles with unusually high pay. They frequently move conversations quickly to encrypted chat apps and ask applicants to pay upfront or deposit checks.',
    warningSigns: [
      'Job offers sent without an interview or after only brief text-message questions.',
      'Requests to pay for "onboarding kits," background checks, software licenses, or crypto deposits.',
      'Instructions to deposit a check and send part of the funds onward to a vendor.',
      'Recruiter emails from personal domains instead of the company corporate domain.',
    ],
    actions: [
      'Confirm the role directly on the employer official careers webpage.',
      'Never transfer money, buy gift cards, or share bank login details to secure a job.',
      'Search the company name alongside words like "scam" or "fake recruiter" before replying.',
    ],
  },
  {
    id: 'payments',
    number: '03',
    title: 'How to avoid online payment scams',
    subtitle: 'Protecting bank transfers, cards, and peer-to-peer payments',
    overview:
      'Scammers steer victims toward irreversible payment methods so funds cannot be recovered once sent. Being pressured to pay immediately is one of the strongest warning signals.',
    warningSigns: [
      'Insistence on gift cards, cryptocurrency, wire transfers, or cash apps for unfamiliar sellers.',
      'Overpayment stories asking you to refund the "extra" balance right away.',
      'Sellers refusing secure checkout platforms or offering prices far below market value.',
      'Invoices for services or subscriptions you never ordered.',
    ],
    actions: [
      'Use payment methods with buyer protection and dispute support when shopping online.',
      'Double-check recipient details before confirming any bank or peer-to-peer transfer.',
      'Dispute unauthorized charges through your bank official fraud department immediately.',
    ],
  },
  {
    id: 'links',
    number: '04',
    title: 'How to recognize suspicious links',
    subtitle: 'Reading URLs carefully before opening a website',
    overview:
      'Attack links often disguise where they truly lead by hiding the real domain inside long subdomains, swapping visually similar letters, or using shortened URLs.',
    warningSigns: [
      'Brand names placed inside a subdomain before the real domain (for example, brand-login.other-site.example).',
      'Lookalike characters replacing letters with digits such as "0" for "o" or "1" for "l".',
      'Raw IP addresses (like 192.0.2.45) instead of a registered domain name.',
      'Unfamiliar shortened links or unexpected "@" symbols inside the address.',
    ],
    actions: [
      'Hover over links on desktop (or long-press on mobile) to inspect the true domain name.',
      'Remember that pattern-based link scanners cannot guarantee a site is safe — always verify independently.',
      'When in doubt, navigate manually by typing the trusted homepage URL yourself.',
    ],
  },
  {
    id: 'privacy',
    number: '05',
    title: 'How to protect personal information',
    subtitle: 'Building lasting habits that limit identity theft exposure',
    overview:
      'Strong everyday security habits make impersonation and account takeover significantly harder, even if a scammer obtains part of your contact details.',
    warningSigns: [
      'Reusing the same password across email, banking, and shopping sites.',
      'Unsolicited calls or chats asking you to read back verification codes.',
      'Public social profiles revealing birthdays, phone numbers, home addresses, or travel plans.',
    ],
    actions: [
      'Enable multi-factor authentication (MFA) on your email, banking, and social accounts.',
      'Use unique passwords managed in a reputable password manager.',
      'Never share one-time passcodes, government ID photos, or banking PINs with unsolicited contacts.',
    ],
  },
];

export function SecurityGuidePage() {
  const [openId, setOpenId] = useState<string>('phishing');

  return (
    <div className="space-y-6">
      {/* Editorial Header Panel */}
      <section className="liquid-glass overflow-hidden p-6 sm:p-8">
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#A84D69]">
              <BookOpen className="h-4 w-4 text-[#650D2B]" />
              Security Guide
            </div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-[#292329] sm:text-4xl">
              Practical habits for calmer digital safety
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-[#63555B]">
              Learn how modern scams operate across messages, job offers, online payments, and
              deceptive links — written clearly so you can spot warning signs early.
            </p>
          </div>
          <div className="overflow-hidden rounded-[22px] border border-white/80 shadow-[0_18px_36px_-18px_rgba(101,13,43,0.18)]">
            <img
              src={GUIDE_EDITORIAL_IMG}
              alt="Optical crystal blocks and deep maroon lens on ivory stone symbolizing clarity and verification"
              referrerPolicy="no-referrer"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Editorial Accordion Topics */}
      <section className="space-y-4">
        {GUIDE_TOPICS.map((topic) => {
          const isOpen = openId === topic.id;
          return (
            <article key={topic.id} className="liquid-glass p-5 sm:p-6">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? '' : topic.id)}
                  className="flex w-full items-start justify-between gap-4 text-left"
                  aria-expanded={isOpen}
                >
                  <div className="space-y-1">
                    <p className="font-mono text-xs font-semibold text-[#A84D69]">
                      {topic.number}. Digital Safety Essentials
                    </p>
                    <h2 className="font-display text-xl font-semibold tracking-tight text-[#292329] sm:text-2xl">
                      {topic.title}
                    </h2>
                    <p className="text-xs text-[#63555B] sm:text-sm">{topic.subtitle}</p>
                  </div>
                  <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-white/75 bg-white/55 text-[#650D2B]">
                    {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="mt-5 space-y-5 border-t liquid-divider pt-5">
                    <p className="max-w-[74ch] text-sm leading-7 text-[#292329]">
                      {topic.overview}
                    </p>

                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-2.5">
                        <h3 className="text-xs font-semibold tracking-wide text-[#650D2B]">
                          Common Warning Signs
                        </h3>
                        <ul className="space-y-2 text-sm leading-relaxed text-[#4E4248]">
                          {topic.warningSigns.map((item) => (
                            <li key={item} className="border-b liquid-divider pb-2 last:border-b-0 last:pb-0">
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-2.5">
                        <h3 className="text-xs font-semibold tracking-wide text-[#1B6B4D]">
                          Recommended Actions
                        </h3>
                        <ul className="space-y-2 text-sm leading-relaxed text-[#4E4248]">
                          {topic.actions.map((item) => (
                            <li key={item} className="border-b liquid-divider pb-2 last:border-b-0 last:pb-0">
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
