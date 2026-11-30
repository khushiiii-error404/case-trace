import type { LegalCase, UserProfile } from '../types/case.ts';

export const DEFAULT_USER_PROFILE: UserProfile = {
  fullName: 'Khushi Bhure',
  email: 'khushibhure05@gmail.com',
  role: 'Law Student (LL.B. / B.A. LL.B.)',
  barOrRollNumber: 'BLR-LAW-2026-048',
  organization: 'Bengaluru Legal Research Desk',
  primaryCourt: 'High Court of Karnataka, Bengaluru',
  statutePreference: 'Both (Cross-Referenced)',
  bio: 'Focused on civil commercial disputes, criminal evidentiary review under BNS/BNSS/BSA 2023, and electronic evidence admissibility.',
  updatedAt: '2026-11-27T08:00:00.000Z',
};

export const SEED_CASES: LegalCase[] = [
  {
    id: 'case-mehta-deccan',
    title: 'Ananya Mehta v. Deccan Freight Pvt. Ltd.',
    caseNumber: 'O.S. No. 4182/2026',
    jurisdiction: 'City Civil & Sessions Court, Bengaluru · Commercial & Employment',
    category: 'Civil Suit (Indian Contract Act & IT Act)',
    description:
      'Suit for declaration and recovery of withheld performance dues (Rs. 4,50,000) challenging summary dismissal for alleged data exfiltration under Section 43/66 IT Act and breach of confidentiality.',
    createdAt: '2026-11-12T09:30:00.000Z',
    updatedAt: '2026-11-26T14:20:00.000Z',
    lastAnalyzedAt: '2026-11-26T14:20:00.000Z',
    documents: [
      {
        id: 'doc-md-1',
        title: 'Exhibit P1 — Show-Cause & Termination Order',
        docType: 'legal_filing',
        fileName: 'exhibit_p1_termination_order.txt',
        uploadedAt: '2026-11-12T09:35:00.000Z',
        pageCount: 2,
        pages: [
          {
            pageNumber: 1,
            text:
              'DECCAN FREIGHT PRIVATE LIMITED — KORAMANGALA, BENGALURU\n' +
              'Ref: DFPL/HR/2026/1042 | Date: October 16, 2026\n' +
              'To: Ms. Ananya Mehta, Senior Logistics Optimisation Lead\n' +
              'From: Vikram Deshmukh, Vice President (Operations)\n' +
              'Subject: Immediate Termination for Cause & Forfeiture of Variable Pay\n\n' +
              'Pursuant to Clause 14 of your Employment Agreement dated April 1, 2024, your services stand terminated with immediate effect on grounds of gross misconduct and breach of trust.\n\n' +
              'An internal inquiry concluded that on October 14, 2026, at approximately 10:15 PM IST, you entered the restricted 4th-Floor Server Annex at Bengaluru HQ using your RFID access card and copied confidential South-Zone Freight Tariff sheets onto an unencrypted personal USB drive.',
          },
          {
            pageNumber: 2,
            text:
              'Further, you failed to surrender your company-issued ThinkPad laptop during the exit meeting on October 16, 2026, creating grave apprehension of continuing misuse of proprietary trade data.\n\n' +
              'Accordingly, the company is forfeiting your Q2–Q3 performance bonus of Rs. 4,50,000 under Clause 14.3 of the service contract.',
          },
        ],
        fullText:
          'DECCAN FREIGHT PRIVATE LIMITED — KORAMANGALA, BENGALURU\nRef: DFPL/HR/2026/1042 | Date: October 16, 2026\nTo: Ms. Ananya Mehta, Senior Logistics Optimisation Lead\nFrom: Vikram Deshmukh, Vice President (Operations)\nSubject: Immediate Termination for Cause & Forfeiture of Variable Pay\n\nPursuant to Clause 14 of your Employment Agreement dated April 1, 2024, your services stand terminated with immediate effect on grounds of gross misconduct and breach of trust.\n\nAn internal inquiry concluded that on October 14, 2026, at approximately 10:15 PM IST, you entered the restricted 4th-Floor Server Annex at Bengaluru HQ using your RFID access card and copied confidential South-Zone Freight Tariff sheets onto an unencrypted personal USB drive.\n\nFurther, you failed to surrender your company-issued ThinkPad laptop during the exit meeting on October 16, 2026, creating grave apprehension of continuing misuse of proprietary trade data.\n\nAccordingly, the company is forfeiting your Q2–Q3 performance bonus of Rs. 4,50,000 under Clause 14.3 of the service contract.',
      },
      {
        id: 'doc-md-2',
        title: 'Exhibit P2 — Evidence Affidavit of Plaintiff (Ananya Mehta)',
        docType: 'witness_statement',
        fileName: 'exhibit_p2_mehta_affidavit.txt',
        uploadedAt: '2026-11-12T09:42:00.000Z',
        pageCount: 2,
        pages: [
          {
            pageNumber: 1,
            text:
              'IN THE COURT OF THE CITY CIVIL JUDGE AT BENGALURU\n' +
              'O.S. No. 4182/2026 — Affidavit in Chief of PW-1 Ananya Mehta\n\n' +
              '1. On October 14, 2026, I worked at my 3rd-floor desk until 6:30 PM IST. At 6:42 PM, I swiped out at the Ground Floor Lobby turnstile and boarded the Namma Metro from Indiranagar to Yeshwantpur.\n' +
              '2. I paid for dinner at Udupi Upahar, Malleswaram via UPI Ref #6289144201 at 7:48 PM IST. I never returned to the Koramangala office that night and hold no clearance for the 4th-Floor Server Annex.',
          },
          {
            pageNumber: 2,
            text:
              '3. On October 16, 2026, at 9:15 AM IST, I met HR Manager Kavita Iyer and handed over my company ThinkPad X1 (Asset Tag #DF-4092) and RFID card. Ms. Iyer signed the No-Dues / Asset Handover Receipt at 9:25 AM.\n' +
              '4. Two weeks earlier, on October 2, 2026, I submitted a formal written whistle-blower grievance to the Internal Ethics Committee flagging inflated GST-freight invoicing on the Chennai Corridor.',
          },
        ],
        fullText:
          'IN THE COURT OF THE CITY CIVIL JUDGE AT BENGALURU\nO.S. No. 4182/2026 — Affidavit in Chief of PW-1 Ananya Mehta\n\n1. On October 14, 2026, I worked at my 3rd-floor desk until 6:30 PM IST. At 6:42 PM, I swiped out at the Ground Floor Lobby turnstile and boarded the Namma Metro from Indiranagar to Yeshwantpur.\n2. I paid for dinner at Udupi Upahar, Malleswaram via UPI Ref #6289144201 at 7:48 PM IST. I never returned to the Koramangala office that night and hold no clearance for the 4th-Floor Server Annex.\n\n3. On October 16, 2026, at 9:15 AM IST, I met HR Manager Kavita Iyer and handed over my company ThinkPad X1 (Asset Tag #DF-4092) and RFID card. Ms. Iyer signed the No-Dues / Asset Handover Receipt at 9:25 AM.\n4. Two weeks earlier, on October 2, 2026, I submitted a formal written whistle-blower grievance to the Internal Ethics Committee flagging inflated GST-freight invoicing on the Chennai Corridor.',
      },
      {
        id: 'doc-md-3',
        title: 'Exhibit D1 — Biometric & RFID Access Audit Log (with BSA Sec. 63 Note)',
        docType: 'evidence_record',
        fileName: 'exhibit_d1_rfid_access_log.txt',
        uploadedAt: '2026-11-12T09:50:00.000Z',
        pageCount: 1,
        pages: [
          {
            pageNumber: 1,
            text:
              'SHIELDNET ACCESS CONTROL — RAW RFID AUDIT LOG (BENGALURU HQ)\n' +
              'Cardholder: Ananya Mehta (RFID #B-8814, Tier: 3rd Floor Standard)\n' +
              'Certificate Status: Accompanied by Section 63 BSA, 2023 Electronic Record Certificate\n\n' +
              '2026-10-14 08:31:12 IST | Ground Lobby IN   | RFID #B-8814 | GRANTED\n' +
              '2026-10-14 18:42:09 IST | Ground Lobby OUT  | RFID #B-8814 | GRANTED\n' +
              '2026-10-14 19:00:00 IST | After-Hours Lock  | RFID #B-8814 | AUTO-SUSPENDED (Policy)\n' +
              '2026-10-14 22:15:44 IST | 4th-Fl Server Room| RFID #B-3109 (R. Subramanian) | GRANTED\n' +
              '2026-10-16 09:02:18 IST | Ground Lobby IN   | RFID #B-8814 | GRANTED\n' +
              '2026-10-16 09:27:05 IST | HR Admin Console  | RFID #B-8814 | DEACTIVATED BY K. IYER',
          },
        ],
        fullText:
          'SHIELDNET ACCESS CONTROL — RAW RFID AUDIT LOG (BENGALURU HQ)\nCardholder: Ananya Mehta (RFID #B-8814, Tier: 3rd Floor Standard)\nCertificate Status: Accompanied by Section 63 BSA, 2023 Electronic Record Certificate\n\n2026-10-14 08:31:12 IST | Ground Lobby IN   | RFID #B-8814 | GRANTED\n2026-10-14 18:42:09 IST | Ground Lobby OUT  | RFID #B-8814 | GRANTED\n2026-10-14 19:00:00 IST | After-Hours Lock  | RFID #B-8814 | AUTO-SUSPENDED (Policy)\n2026-10-14 22:15:44 IST | 4th-Fl Server Room| RFID #B-3109 (R. Subramanian) | GRANTED\n2026-10-16 09:02:18 IST | Ground Lobby IN   | RFID #B-8814 | GRANTED\n2026-10-16 09:27:05 IST | HR Admin Console  | RFID #B-8814 | DEACTIVATED BY K. IYER',
      },
      {
        id: 'doc-md-4',
        title: 'Exhibit D2 — IT Audit Email & Signed Asset Handover Receipt',
        docType: 'correspondence',
        fileName: 'exhibit_d2_it_audit_and_receipt.txt',
        uploadedAt: '2026-11-12T10:01:00.000Z',
        pageCount: 1,
        pages: [
          {
            pageNumber: 1,
            text:
              'From: Raghav Subramanian, Head of IT Infrastructure\n' +
              'To: Vikram Deshmukh, VP Operations\n' +
              'Date: October 15, 2026, 4:10 PM IST\n' +
              'Subject: Re: Server Annex Alert & South-Zone Tariff Workbook\n\n' +
              'Vikram, I noticed an unusual export of the South-Zone Freight Tariff workbook from the staging folder last night. I suspect someone copied it to a USB pen drive, though our endpoint DLP logging agent was disabled during server patching, so there is no USB hardware ID, hash value, or Section 63 BSA electronic trail identifying who executed the copy.\n\n' +
              '--- APPENDED HR ASSET HANDOVER RECEIPT ---\n' +
              'Signed Equipment Return Memo — Oct 16, 2026, 09:25 AM IST\n' +
              'Returned by Ms. Ananya Mehta: 1x ThinkPad X1 (#DF-4092), 1x RFID Card (#B-8814). Verified & Received by: Kavita Iyer, HR Manager.',
          },
        ],
        fullText:
          'From: Raghav Subramanian, Head of IT Infrastructure\nTo: Vikram Deshmukh, VP Operations\nDate: October 15, 2026, 4:10 PM IST\nSubject: Re: Server Annex Alert & South-Zone Tariff Workbook\n\nVikram, I noticed an unusual export of the South-Zone Freight Tariff workbook from the staging folder last night. I suspect someone copied it to a USB pen drive, though our endpoint DLP logging agent was disabled during server patching, so there is no USB hardware ID, hash value, or Section 63 BSA electronic trail identifying who executed the copy.\n\n--- APPENDED HR ASSET HANDOVER RECEIPT ---\nSigned Equipment Return Memo — Oct 16, 2026, 09:25 AM IST\nReturned by Ms. Ananya Mehta: 1x ThinkPad X1 (#DF-4092), 1x RFID Card (#B-8814). Verified & Received by: Kavita Iyer, HR Manager.',
      },
    ],
    people: [
      {
        id: 'p-md-1',
        name: 'Ananya Mehta',
        role: 'Plaintiff (PW-1) / Former Senior Logistics Optimisation Lead',
        affiliation: 'Deccan Freight Pvt. Ltd. (Former)',
        notes: 'Seeks declaration that termination is illegal and recovery of Rs. 4,50,000 bonus.',
      },
      {
        id: 'p-md-2',
        name: 'Vikram Deshmukh',
        role: 'VP (Operations)',
        affiliation: 'Deccan Freight Pvt. Ltd.',
        notes: 'Issued October 16 termination order alleging Clause 14 misconduct.',
      },
      {
        id: 'p-md-3',
        name: 'Raghav Subramanian',
        role: 'Head of IT Infrastructure',
        affiliation: 'Deccan Freight Pvt. Ltd.',
        notes: 'RFID #B-3109 recorded entering 4th-Floor Server Room at 22:15:44 IST on Oct 14.',
      },
      {
        id: 'p-md-4',
        name: 'Kavita Iyer',
        role: 'HR Manager',
        affiliation: 'Deccan Freight Pvt. Ltd.',
        notes: 'Signed asset handover memo at 09:25 AM and deactivated RFID #B-8814.',
      },
    ],
    claims: [
      {
        id: 'c-md-1',
        code: 'CLM-01',
        title: 'Alleged 10:15 PM Server Room Entry by Ananya Mehta',
        description:
          'Defendant claims Ananya Mehta used her RFID card on October 14, 2026 at 10:15 PM IST to enter the restricted 4th-Floor Server Annex.',
        assertedBy: 'Deccan Freight Pvt. Ltd. (Vikram Deshmukh)',
        status: 'contradicted',
        sourceDocId: 'doc-md-1',
        sourceDocTitle: 'Exhibit P1 — Show-Cause & Termination Order',
        sourcePage: 1,
        verbatimPassage:
          'on October 14, 2026, at approximately 10:15 PM IST, you entered the restricted 4th-Floor Server Annex at Bengaluru HQ using your RFID access card',
        reasoning:
          'Refuted by Exhibit D1 (certified under Sec. 63 BSA, 2023), showing Mehta swiped out at 18:42:09 IST, her card auto-suspended at 19:00:00, and RFID #B-3109 (R. Subramanian) accessed the Server Room at 22:15:44 IST.',
      },
      {
        id: 'c-md-2',
        code: 'CLM-02',
        title: 'Alleged USB Exfiltration of Freight Tariff Sheets',
        description:
          'Defendant alleges Mehta copied confidential South-Zone Freight Tariff sheets onto an unencrypted personal USB drive.',
        assertedBy: 'Deccan Freight Pvt. Ltd. (Vikram Deshmukh)',
        status: 'insufficient_evidence',
        sourceDocId: 'doc-md-1',
        sourceDocTitle: 'Exhibit P1 — Show-Cause & Termination Order',
        sourcePage: 1,
        verbatimPassage:
          'copied confidential South-Zone Freight Tariff sheets onto an unencrypted personal USB drive.',
        reasoning:
          'No admissible electronic evidence under Section 63 BSA / Section 65B IEA supports this claim; Exhibit D2 confirms the DLP agent was disabled and no USB hardware ID or hash exists.',
      },
      {
        id: 'c-md-3',
        code: 'CLM-03',
        title: 'Non-Return of Company ThinkPad Laptop at Exit',
        description:
          'Management asserts Mehta failed to surrender her company laptop during the October 16 exit meeting.',
        assertedBy: 'Deccan Freight Pvt. Ltd. (Vikram Deshmukh)',
        status: 'contradicted',
        sourceDocId: 'doc-md-1',
        sourceDocTitle: 'Exhibit P1 — Show-Cause & Termination Order',
        sourcePage: 2,
        verbatimPassage:
          'you failed to surrender your company-issued ThinkPad laptop during the exit meeting on October 16, 2026',
        reasoning:
          'Directly contradicted by the signed No-Dues / Asset Return Memo (Exhibit D2) executed by HR Manager Kavita Iyer at 09:25 AM IST confirming return of ThinkPad X1 #DF-4092.',
      },
      {
        id: 'c-md-4',
        code: 'CLM-04',
        title: 'Mehta Left Koramangala HQ at 6:42 PM IST on Oct 14',
        description:
          'Plaintiff testifies she swiped out at 6:42 PM IST, boarded Namma Metro, and did not return.',
        assertedBy: 'Ananya Mehta (Plaintiff PW-1)',
        status: 'supported',
        sourceDocId: 'doc-md-2',
        sourceDocTitle: 'Exhibit P2 — Evidence Affidavit of Plaintiff (Ananya Mehta)',
        sourcePage: 1,
        verbatimPassage:
          'At 6:42 PM, I swiped out at the Ground Floor Lobby turnstile and boarded the Namma Metro from Indiranagar to Yeshwantpur.',
        reasoning:
          'Corroborated by Exhibit D1 automated RFID log recording Ground Lobby OUT at 18:42:09 IST and after-hours suspension at 19:00:00 IST.',
      },
      {
        id: 'c-md-5',
        code: 'CLM-05',
        title: 'Retaliatory Dismissal After Oct 2 Ethics Grievance',
        description:
          'Mehta asserts her dismissal followed a protected whistle-blower complaint on October 2 regarding inflated GST-freight invoicing.',
        assertedBy: 'Ananya Mehta (Plaintiff PW-1)',
        status: 'insufficient_evidence',
        sourceDocId: 'doc-md-2',
        sourceDocTitle: 'Exhibit P2 — Evidence Affidavit of Plaintiff (Ananya Mehta)',
        sourcePage: 2,
        verbatimPassage:
          'on October 2, 2026, I submitted a formal written whistle-blower grievance to the Internal Ethics Committee flagging inflated GST-freight invoicing',
        reasoning:
          'Asserted in PW-1’s affidavit, but the copy of the October 2 Ethics Committee filing and acknowledgment receipt have not yet been produced in evidence.',
      },
    ],
    evidence: [
      {
        id: 'ev-md-1',
        code: 'EVD-01',
        title: 'ShieldNet Lobby Exit & Auto-Suspension Record',
        category: 'digital_log',
        description:
          'BSA Sec. 63 certified RFID log showing Mehta’s card exited at 18:42:09 IST and was auto-suspended at 19:00:00 IST.',
        sourceDocId: 'doc-md-3',
        sourceDocTitle: 'Exhibit D1 — Biometric & RFID Access Audit Log (with BSA Sec. 63 Note)',
        sourcePage: 1,
        verbatimPassage:
          '2026-10-14 18:42:09 IST | Ground Lobby OUT  | RFID #B-8814 | GRANTED\n2026-10-14 19:00:00 IST | After-Hours Lock  | RFID #B-8814 | AUTO-SUSPENDED (Policy)',
      },
      {
        id: 'ev-md-2',
        code: 'EVD-02',
        title: '4th-Floor Server Room Entry by R. Subramanian (#B-3109)',
        category: 'digital_log',
        description:
          'RFID log proving card #B-3109 (assigned to IT Head Raghav Subramanian) unlocked the Server Room at 22:15:44 IST.',
        sourceDocId: 'doc-md-3',
        sourceDocTitle: 'Exhibit D1 — Biometric & RFID Access Audit Log (with BSA Sec. 63 Note)',
        sourcePage: 1,
        verbatimPassage:
          '2026-10-14 22:15:44 IST | 4th-Fl Server Room| RFID #B-3109 (R. Subramanian) | GRANTED',
      },
      {
        id: 'ev-md-3',
        code: 'EVD-03',
        title: 'Disabled Endpoint DLP & Missing Sec. 63 BSA Trail',
        category: 'documentary',
        description:
          'IT Head admits DLP logging was disabled during patching and no USB ID, hash, or Sec. 63 electronic trail exists.',
        sourceDocId: 'doc-md-4',
        sourceDocTitle: 'Exhibit D2 — IT Audit Email & Signed Asset Handover Receipt',
        sourcePage: 1,
        verbatimPassage:
          'our endpoint DLP logging agent was disabled during server patching, so there is no USB hardware ID, hash value, or Section 63 BSA electronic trail identifying who executed the copy.',
      },
      {
        id: 'ev-md-4',
        code: 'EVD-04',
        title: 'Signed HR Asset Handover Receipt (#DF-4092)',
        category: 'documentary',
        description:
          'Handover memo signed by HR Manager Kavita Iyer at 09:25 AM IST confirming return of ThinkPad X1 #DF-4092 and RFID #B-8814.',
        sourceDocId: 'doc-md-4',
        sourceDocTitle: 'Exhibit D2 — IT Audit Email & Signed Asset Handover Receipt',
        sourcePage: 1,
        verbatimPassage:
          'Signed Equipment Return Memo — Oct 16, 2026, 09:25 AM IST\nReturned by Ms. Ananya Mehta: 1x ThinkPad X1 (#DF-4092), 1x RFID Card (#B-8814). Verified & Received by: Kavita Iyer, HR Manager.',
      },
      {
        id: 'ev-md-5',
        code: 'EVD-05',
        title: 'PW-1 Sworn Testimony on Metro & Malleswaram UPI Receipt',
        category: 'witness_testimony',
        description:
          'Affidavit citing 7:48 PM IST UPI Ref #6289144201 at Udupi Upahar, Malleswaram.',
        sourceDocId: 'doc-md-2',
        sourceDocTitle: 'Exhibit P2 — Evidence Affidavit of Plaintiff (Ananya Mehta)',
        sourcePage: 1,
        verbatimPassage:
          'I paid for dinner at Udupi Upahar, Malleswaram via UPI Ref #6289144201 at 7:48 PM IST.',
      },
    ],
    relationships: [
      {
        id: 'rel-md-1',
        claimId: 'c-md-1',
        evidenceId: 'ev-md-1',
        type: 'contradicts',
        explanation:
          'Mehta swiped out at 18:42:09 IST and her RFID card auto-suspended at 19:00:00 IST.',
      },
      {
        id: 'rel-md-2',
        claimId: 'c-md-1',
        evidenceId: 'ev-md-2',
        type: 'contradicts',
        explanation:
          'Server room entry at 22:15:44 IST was executed using RFID #B-3109 (R. Subramanian).',
      },
      {
        id: 'rel-md-3',
        claimId: 'c-md-2',
        evidenceId: 'ev-md-3',
        type: 'related',
        explanation:
          'IT Head admits no USB hardware ID, hash, or Section 63 BSA electronic record exists.',
      },
      {
        id: 'rel-md-4',
        claimId: 'c-md-3',
        evidenceId: 'ev-md-4',
        type: 'contradicts',
        explanation:
          'Signed HR handover receipt proves ThinkPad X1 #DF-4092 was surrendered at 09:25 AM IST.',
      },
      {
        id: 'rel-md-5',
        claimId: 'c-md-4',
        evidenceId: 'ev-md-1',
        type: 'supports',
        explanation: 'Certified ShieldNet log confirms 18:42:09 IST departure.',
      },
      {
        id: 'rel-md-6',
        claimId: 'c-md-4',
        evidenceId: 'ev-md-5',
        type: 'supports',
        explanation: 'Malleswaram UPI dining record corroborates absence from Koramangala HQ.',
      },
    ],
    timeline: [
      {
        id: 'tl-md-1',
        dateSortKey: '2026-10-02T12:00:00',
        displayDate: 'Oct 02, 2026',
        title: 'Ethics Grievance Allegedly Filed',
        description:
          'Ananya Mehta states she filed a written complaint regarding inflated GST-freight invoicing on the Chennai Corridor.',
        location: 'Deccan Freight Internal Ethics Committee',
        peopleInvolved: ['Ananya Mehta'],
        sourceDocId: 'doc-md-2',
        sourceDocTitle: 'Exhibit P2 — Evidence Affidavit of Plaintiff (Ananya Mehta)',
        sourcePage: 2,
        verbatimPassage:
          'on October 2, 2026, I submitted a formal written whistle-blower grievance to the Internal Ethics Committee flagging inflated GST-freight invoicing',
        hasDiscrepancy: false,
        discrepancyNote: '',
      },
      {
        id: 'tl-md-2',
        dateSortKey: '2026-10-14T18:42:09',
        displayDate: 'Oct 14, 2026 · 18:42 IST',
        title: 'Mehta Swipes Out of Bengaluru HQ',
        description:
          'RFID #B-8814 logs Ground Lobby OUT at 18:42:09 IST; standard after-hours lock triggers at 19:00:00 IST.',
        location: 'Koramangala HQ · Ground Lobby',
        peopleInvolved: ['Ananya Mehta'],
        sourceDocId: 'doc-md-3',
        sourceDocTitle: 'Exhibit D1 — Biometric & RFID Access Audit Log (with BSA Sec. 63 Note)',
        sourcePage: 1,
        verbatimPassage:
          '2026-10-14 18:42:09 IST | Ground Lobby OUT  | RFID #B-8814 | GRANTED',
        hasDiscrepancy: false,
        discrepancyNote: '',
      },
      {
        id: 'tl-md-3',
        dateSortKey: '2026-10-14T22:15:44',
        displayDate: 'Oct 14, 2026 · 22:15 IST',
        title: '4th-Floor Server Room Access Event',
        description:
          'Termination order alleges Mehta entered the Server Annex at 10:15 PM IST, whereas certified RFID records show R. Subramanian (#B-3109).',
        location: 'Koramangala HQ · 4th-Floor Server Annex',
        peopleInvolved: ['Raghav Subramanian', 'Ananya Mehta'],
        sourceDocId: 'doc-md-3',
        sourceDocTitle: 'Exhibit D1 — Biometric & RFID Access Audit Log (with BSA Sec. 63 Note)',
        sourcePage: 1,
        verbatimPassage:
          '2026-10-14 22:15:44 IST | 4th-Fl Server Room| RFID #B-3109 (R. Subramanian) | GRANTED',
        hasDiscrepancy: true,
        discrepancyNote:
          'Exhibit P1 attributes the 22:15 entry to Mehta, directly conflicting with Exhibit D1 showing Raghav Subramanian (#B-3109).',
      },
      {
        id: 'tl-md-4',
        dateSortKey: '2026-10-15T16:10:00',
        displayDate: 'Oct 15, 2026 · 16:10 IST',
        title: 'IT Audit Email Discloses Disabled DLP Agent',
        description:
          'Raghav Subramanian informs VP Deshmukh of staging export but admits endpoint DLP logging was disabled.',
        location: 'Bengaluru HQ · IT Dept',
        peopleInvolved: ['Raghav Subramanian', 'Vikram Deshmukh'],
        sourceDocId: 'doc-md-4',
        sourceDocTitle: 'Exhibit D2 — IT Audit Email & Signed Asset Handover Receipt',
        sourcePage: 1,
        verbatimPassage:
          'our endpoint DLP logging agent was disabled during server patching, so there is no USB hardware ID, hash value, or Section 63 BSA electronic trail',
        hasDiscrepancy: false,
        discrepancyNote: '',
      },
      {
        id: 'tl-md-5',
        dateSortKey: '2026-10-16T09:25:00',
        displayDate: 'Oct 16, 2026 · 09:25 IST',
        title: 'Laptop Handover Signed & Termination Order Issued',
        description:
          'HR Manager Kavita Iyer signs asset return receipt for ThinkPad X1 #DF-4092 at 09:25 AM IST; termination order claims laptop was retained.',
        location: 'Bengaluru HQ · HR Desk',
        peopleInvolved: ['Ananya Mehta', 'Kavita Iyer', 'Vikram Deshmukh'],
        sourceDocId: 'doc-md-4',
        sourceDocTitle: 'Exhibit D2 — IT Audit Email & Signed Asset Handover Receipt',
        sourcePage: 1,
        verbatimPassage:
          'Signed Equipment Return Memo — Oct 16, 2026, 09:25 AM IST\nReturned by Ms. Ananya Mehta: 1x ThinkPad X1 (#DF-4092)',
        hasDiscrepancy: true,
        discrepancyNote:
          'Exhibit P1 Page 2 claims Mehta failed to surrender her laptop, contradicting the 09:25 AM IST signed receipt.',
      },
    ],
    contradictions: [
      {
        id: 'con-md-1',
        title: 'Conflicting Attribution of 10:15 PM IST Server Annex Entry',
        severity: 'high',
        description:
          'Termination Order (Exhibit P1) accuses Ananya Mehta of entering the 4th-Floor Server Annex at 10:15 PM IST on Oct 14, while the BSA Sec. 63 certified ShieldNet RFID log records Mehta exiting at 6:42 PM and Raghav Subramanian (#B-3109) entering at 22:15:44 IST.',
        statementA: {
          docId: 'doc-md-1',
          docTitle: 'Exhibit P1 — Show-Cause & Termination Order',
          page: 1,
          speakerOrSource: 'Vikram Deshmukh (Termination Order)',
          excerpt:
            'on October 14, 2026, at approximately 10:15 PM IST, you entered the restricted 4th-Floor Server Annex at Bengaluru HQ using your RFID access card',
        },
        statementB: {
          docId: 'doc-md-3',
          docTitle: 'Exhibit D1 — Biometric & RFID Access Audit Log (with BSA Sec. 63 Note)',
          page: 1,
          speakerOrSource: 'ShieldNet RFID Audit Log',
          excerpt:
            '2026-10-14 19:00:00 IST | After-Hours Lock  | RFID #B-8814 | AUTO-SUSPENDED (Policy)\n2026-10-14 22:15:44 IST | 4th-Fl Server Room| RFID #B-3109 (R. Subramanian) | GRANTED',
        },
        affectedClaimIds: ['c-md-1', 'c-md-4'],
        analysis:
          'Under Sections 104–105 of the Bharatiya Sakshya Adhiniyam, 2023 (burden of proof), the employer bears the burden to establish misconduct; certified RFID records disprove Mehta’s presence.',
        resolved: false,
      },
      {
        id: 'con-md-2',
        title: 'Contradiction Regarding Surrender of Company ThinkPad (#DF-4092)',
        severity: 'high',
        description:
          'Exhibit P1 alleges non-return of the corporate laptop on October 16, directly contradicted by HR Manager Kavita Iyer’s signed handover receipt at 09:25 AM IST.',
        statementA: {
          docId: 'doc-md-1',
          docTitle: 'Exhibit P1 — Show-Cause & Termination Order',
          page: 2,
          speakerOrSource: 'Vikram Deshmukh (Termination Order)',
          excerpt:
            'you failed to surrender your company-issued ThinkPad laptop during the exit meeting on October 16, 2026',
        },
        statementB: {
          docId: 'doc-md-4',
          docTitle: 'Exhibit D2 — IT Audit Email & Signed Asset Handover Receipt',
          page: 1,
          speakerOrSource: 'Kavita Iyer (Signed HR Receipt)',
          excerpt:
            'Signed Equipment Return Memo — Oct 16, 2026, 09:25 AM IST\nReturned by Ms. Ananya Mehta: 1x ThinkPad X1 (#DF-4092), 1x RFID Card (#B-8814). Verified & Received by: Kavita Iyer, HR Manager.',
        },
        affectedClaimIds: ['c-md-3'],
        analysis:
          'Under BSA Section 94 (documentary exclusion of contrary oral assertion), the contemporaneous written receipt signed by HR defeats the assertion of non-return.',
        resolved: false,
      },
    ],
    summary: {
      overview:
        'In O.S. No. 4182/2026 before the City Civil Court, Bengaluru, Ananya Mehta challenges her summary dismissal and Rs. 4,50,000 bonus forfeiture under Clause 14 of her employment agreement. Cross-examination of Exhibits P1–D2 exposes two high-severity factual contradictions in the employer’s termination order and demonstrates that no Section 63 BSA-admissible forensic trail links Mehta to any USB export.',
      undisputedFacts: [
        'Ananya Mehta held RFID #B-8814 with 3rd-Floor Standard tier clearance at Koramangala HQ.',
        'Mehta swiped out at the Ground Floor Lobby at 18:42:09 IST on October 14, 2026.',
        'Deccan Freight’s endpoint DLP logging agent was disabled during server patching on October 14.',
        'Deccan Freight withheld Rs. 4,50,000 in variable pay upon issuing the October 16 termination order.',
      ],
      disputedIssues: [
        'Whether Mehta accessed the 4th-Floor Server Annex at 22:15:44 IST (disproved by ShieldNet RFID log naming Raghav Subramanian #B-3109).',
        'Whether Clause 14.3 forfeiture is legally enforceable under Section 73 / Section 74 of the Indian Contract Act, 1872 absent proof of misconduct or actual loss.',
        'Whether Mehta surrendered ThinkPad X1 #DF-4092 (confirmed by Kavita Iyer’s signed 09:25 AM receipt).',
      ],
      reviewRecommendations: [
        'Produce the Namma Metro smart-card log and NPCI/UPI bank statement for UPI Ref #6289144201 accompanied by a Section 63 BSA certificate.',
        'Call for production under Order XI Rule 14 CPC of the October 2 Ethics Committee grievance receipt and server staging logs.',
      ],
    },
    assistantMessages: [],
  },
  {
    id: 'case-state-kulkarni',
    title: 'State of Maharashtra v. Rohan Kulkarni',
    caseNumber: 'C.C. No. 8914/2026',
    jurisdiction: 'Court of Judicial Magistrate First Class, Pune · Criminal Trial',
    category: 'Criminal Law (BNS / BNSS / BSA 2023)',
    description:
      'Prosecution under Section 305 & Section 331(4) Bharatiya Nyaya Sanhita (BNS, 2023) for night house-breaking/theft at a Chakan warehouse, testing eyewitness reliability against municipal power outage logs.',
    createdAt: '2026-11-18T11:00:00.000Z',
    updatedAt: '2026-11-24T16:45:00.000Z',
    lastAnalyzedAt: '2026-11-24T16:45:00.000Z',
    documents: [
      {
        id: 'doc-sk-1',
        title: 'FIR No. 0412/2026 (Under Sec. 173 BNSS) & Spot Panchnama',
        docType: 'investigation_report',
        fileName: 'fir_0412_chakan_ps.txt',
        uploadedAt: '2026-11-18T11:05:00.000Z',
        pageCount: 1,
        pages: [
          {
            pageNumber: 1,
            text:
              'CHAKAN POLICE STATION, PIMPRI-CHINCHWAD — FIR NO. 0412/2026 (Sec. 173 BNSS)\n' +
              'Offences Alleged: Sec. 305(a), Sec. 331(4) Bharatiya Nyaya Sanhita (BNS), 2023\n' +
              'Date & Time of Occurrence: November 3, 2026 · 11:32 PM IST | FIR Recorded: 11:55 PM IST\n' +
              'Investigating Officer: PSI T. Deshpande\n\n' +
              'First Informant & Night Watchman Shri Ramesh Sawant stated that at 11:32 PM IST he saw a male wearing a dark jacket fleeing Bay 7 of Sahyadri Auto Depot under bright overhead sodium floodlights and identified him as former loader Rohan Kulkarni.\n\n' +
              'Spot Panchnama: Broken Godrej padlock seized at Bay 7; one iron crowbar recovered near Gate 4. Finger Print Bureau reported no chance prints developed on the crowbar or padlock.',
          },
        ],
        fullText:
          'CHAKAN POLICE STATION, PIMPRI-CHINCHWAD — FIR NO. 0412/2026 (Sec. 173 BNSS)\nOffences Alleged: Sec. 305(a), Sec. 331(4) Bharatiya Nyaya Sanhita (BNS), 2023\nDate & Time of Occurrence: November 3, 2026 · 11:32 PM IST | FIR Recorded: 11:55 PM IST\nInvestigating Officer: PSI T. Deshpande\n\nFirst Informant & Night Watchman Shri Ramesh Sawant stated that at 11:32 PM IST he saw a male wearing a dark jacket fleeing Bay 7 of Sahyadri Auto Depot under bright overhead sodium floodlights and identified him as former loader Rohan Kulkarni.\n\nSpot Panchnama: Broken Godrej padlock seized at Bay 7; one iron crowbar recovered near Gate 4. Finger Print Bureau reported no chance prints developed on the crowbar or padlock.',
      },
      {
        id: 'doc-sk-2',
        title: 'MSEDCL Feeder Outage & MIDC Streetlight Log',
        docType: 'evidence_record',
        fileName: 'msedcl_feeder_outage_log.txt',
        uploadedAt: '2026-11-18T11:12:00.000Z',
        pageCount: 1,
        pages: [
          {
            pageNumber: 1,
            text:
              'MAHARASHTRA STATE ELECTRICITY DISTRIBUTION CO. LTD. (MSEDCL) — CHAKAN SUB-DIVISION\n' +
              'Docket #MH-PW-4410 | Outage Window: Nov 2, 2026 18:00 IST to Nov 4, 2026 09:15 IST\n\n' +
              'Feeder Line 12 (Sahyadri Industrial Sector, Bay 1–9) suffered a 11kV transformer relay trip. All high-mast sodium floodlights and perimeter streetlamps along Bay 7 and MIDC Lane 4 remained completely unpowered during the entire outage period.\n\n' +
              'Note: Depot exterior CCTV DVR Camera #4 remained offline due to Feeder 12 outage and discharged UPS battery.',
          },
        ],
        fullText:
          'MAHARASHTRA STATE ELECTRICITY DISTRIBUTION CO. LTD. (MSEDCL) — CHAKAN SUB-DIVISION\nDocket #MH-PW-4410 | Outage Window: Nov 2, 2026 18:00 IST to Nov 4, 2026 09:15 IST\n\nFeeder Line 12 (Sahyadri Industrial Sector, Bay 1–9) suffered a 11kV transformer relay trip. All high-mast sodium floodlights and perimeter streetlamps along Bay 7 and MIDC Lane 4 remained completely unpowered during the entire outage period.\n\nNote: Depot exterior CCTV DVR Camera #4 remained offline due to Feeder 12 outage and discharged UPS battery.',
      },
    ],
    people: [
      {
        id: 'p-sk-1',
        name: 'Rohan Kulkarni',
        role: 'Accused / Former Depot Loader',
        affiliation: 'Sahyadri Auto Depot (Former)',
        notes: 'Named in FIR No. 0412/2026 based on night watchman identification.',
      },
      {
        id: 'p-sk-2',
        name: 'Ramesh Sawant',
        role: 'First Informant (PW-1) / Night Watchman',
        affiliation: 'Sahyadri Auto Depot',
        notes: 'Claimed visual identification under bright sodium floodlights at 11:32 PM IST.',
      },
      {
        id: 'p-sk-3',
        name: 'PSI T. Deshpande',
        role: 'Investigating Officer',
        affiliation: 'Chakan Police Station',
        notes: 'Recorded FIR under Sec. 173 BNSS and conducted Spot Panchnama.',
      },
    ],
    claims: [
      {
        id: 'c-sk-1',
        code: 'CLM-01',
        title: 'Eyewitness Identification Under Bright Floodlights at 11:32 PM IST',
        description:
          'Prosecution relies on PW-1 Ramesh Sawant’s identification of Rohan Kulkarni under bright overhead sodium floodlights.',
        assertedBy: 'Prosecution / PW-1 Ramesh Sawant',
        status: 'contradicted',
        sourceDocId: 'doc-sk-1',
        sourceDocTitle: 'FIR No. 0412/2026 (Under Sec. 173 BNSS) & Spot Panchnama',
        sourcePage: 1,
        verbatimPassage:
          'at 11:32 PM IST he saw a male wearing a dark jacket fleeing Bay 7 of Sahyadri Auto Depot under bright overhead sodium floodlights and identified him as former loader Rohan Kulkarni.',
        reasoning:
          'MSEDCL Docket #MH-PW-4410 proves Feeder Line 12 was down from Nov 2 18:00 IST to Nov 4 09:15 IST, leaving all Bay 7 floodlights unpowered.',
      },
      {
        id: 'c-sk-2',
        code: 'CLM-02',
        title: 'Forensic Nexus to Seized Iron Crowbar',
        description:
          'Prosecution cites the iron crowbar recovered near Gate 4 to link the accused to breaking the Bay 7 padlock.',
        assertedBy: 'Chakan Police Chargesheet',
        status: 'insufficient_evidence',
        sourceDocId: 'doc-sk-1',
        sourceDocTitle: 'FIR No. 0412/2026 (Under Sec. 173 BNSS) & Spot Panchnama',
        sourcePage: 1,
        verbatimPassage:
          'one iron crowbar recovered near Gate 4. Finger Print Bureau reported no chance prints developed on the crowbar or padlock.',
        reasoning:
          'No chance prints, DNA, or Sec. 23 BSA recovery statement links the crowbar to Rohan Kulkarni.',
      },
    ],
    evidence: [
      {
        id: 'ev-sk-1',
        code: 'EVD-01',
        title: 'MSEDCL Feeder 12 Outage Docket #MH-PW-4410',
        category: 'digital_log',
        description:
          'Official MSEDCL utility record confirming Bay 7 sodium floodlights and CCTV Camera #4 were offline during the Nov 3 incident.',
        sourceDocId: 'doc-sk-2',
        sourceDocTitle: 'MSEDCL Feeder Outage & MIDC Streetlight Log',
        sourcePage: 1,
        verbatimPassage:
          'All high-mast sodium floodlights and perimeter streetlamps along Bay 7 and MIDC Lane 4 remained completely unpowered during the entire outage period.',
      },
      {
        id: 'ev-sk-2',
        code: 'EVD-02',
        title: 'Spot Panchnama Crowbar Without Chance Prints',
        category: 'physical_forensic',
        description: 'Seized iron crowbar yielded zero latent fingerprints.',
        sourceDocId: 'doc-sk-1',
        sourceDocTitle: 'FIR No. 0412/2026 (Under Sec. 173 BNSS) & Spot Panchnama',
        sourcePage: 1,
        verbatimPassage:
          'Finger Print Bureau reported no chance prints developed on the crowbar or padlock.',
      },
    ],
    relationships: [
      {
        id: 'rel-sk-1',
        claimId: 'c-sk-1',
        evidenceId: 'ev-sk-1',
        type: 'contradicts',
        explanation:
          'MSEDCL outage log disproves the availability of sodium floodlights at 11:32 PM IST.',
      },
      {
        id: 'rel-sk-2',
        claimId: 'c-sk-2',
        evidenceId: 'ev-sk-2',
        type: 'related',
        explanation: 'Crowbar lacks fingerprint or forensic attribution to the accused.',
      },
    ],
    timeline: [
      {
        id: 'tl-sk-1',
        dateSortKey: '2026-11-02T18:00:00',
        displayDate: 'Nov 02, 2026 · 18:00 IST',
        title: 'MSEDCL Feeder Line 12 Power Outage Starts',
        description:
          '11kV transformer relay trip disables Bay 7 high-mast floodlights and Depot CCTV Camera #4.',
        location: 'Chakan MIDC · Sector Bay 1–9',
        peopleInvolved: [],
        sourceDocId: 'doc-sk-2',
        sourceDocTitle: 'MSEDCL Feeder Outage & MIDC Streetlight Log',
        sourcePage: 1,
        verbatimPassage:
          'Outage Window: Nov 2, 2026 18:00 IST to Nov 4, 2026 09:15 IST',
        hasDiscrepancy: false,
        discrepancyNote: '',
      },
      {
        id: 'tl-sk-2',
        dateSortKey: '2026-11-03T23:32:00',
        displayDate: 'Nov 03, 2026 · 23:32 IST',
        title: 'Alleged Visual Sighting at Bay 7',
        description:
          'PW-1 Ramesh Sawant claims to have seen Kulkarni under bright sodium floodlights while MSEDCL logs confirm blackout.',
        location: 'Sahyadri Auto Depot · Bay 7',
        peopleInvolved: ['Ramesh Sawant', 'Rohan Kulkarni'],
        sourceDocId: 'doc-sk-1',
        sourceDocTitle: 'FIR No. 0412/2026 (Under Sec. 173 BNSS) & Spot Panchnama',
        sourcePage: 1,
        verbatimPassage:
          'at 11:32 PM IST he saw a male wearing a dark jacket fleeing Bay 7 of Sahyadri Auto Depot under bright overhead sodium floodlights',
        hasDiscrepancy: true,
        discrepancyNote:
          'FIR claim of bright sodium floodlights conflicts directly with MSEDCL Docket #MH-PW-4410 outage.',
      },
      {
        id: 'tl-sk-3',
        dateSortKey: '2026-11-03T23:55:00',
        displayDate: 'Nov 03, 2026 · 23:55 IST',
        title: 'FIR Recorded & Spot Panchnama Conducted',
        description:
          'PSI Deshpande records FIR No. 0412/2026 under Sec. 173 BNSS and seizes padlock and crowbar.',
        location: 'Chakan Police Station / Bay 7',
        peopleInvolved: ['PSI T. Deshpande'],
        sourceDocId: 'doc-sk-1',
        sourceDocTitle: 'FIR No. 0412/2026 (Under Sec. 173 BNSS) & Spot Panchnama',
        sourcePage: 1,
        verbatimPassage: 'FIR Recorded: 11:55 PM IST',
        hasDiscrepancy: false,
        discrepancyNote: '',
      },
    ],
    contradictions: [
      {
        id: 'con-sk-1',
        title: 'Illumination Conditions During Night Identification (Bay 7)',
        severity: 'high',
        description:
          'PW-1 Ramesh Sawant claims in FIR No. 0412/2026 he identified Rohan Kulkarni under bright overhead sodium floodlights at 11:32 PM IST, whereas MSEDCL records prove Feeder Line 12 was unpowered.',
        statementA: {
          docId: 'doc-sk-1',
          docTitle: 'FIR No. 0412/2026 (Under Sec. 173 BNSS) & Spot Panchnama',
          page: 1,
          speakerOrSource: 'PW-1 Ramesh Sawant (FIR Statement)',
          excerpt:
            'saw a male wearing a dark jacket fleeing Bay 7 of Sahyadri Auto Depot under bright overhead sodium floodlights and identified him as former loader Rohan Kulkarni.',
        },
        statementB: {
          docId: 'doc-sk-2',
          docTitle: 'MSEDCL Feeder Outage & MIDC Streetlight Log',
          page: 1,
          speakerOrSource: 'MSEDCL Docket #MH-PW-4410',
          excerpt:
            'All high-mast sodium floodlights and perimeter streetlamps along Bay 7 and MIDC Lane 4 remained completely unpowered during the entire outage period.',
        },
        affectedClaimIds: ['c-sk-1'],
        analysis:
          'Under settled Indian criminal jurisprudence (benefit of doubt where light source is disproved), lack of illumination weakens sole eyewitness dock identification without a Test Identification Parade (Sec. 54 BNSS).',
        resolved: false,
      },
    ],
    summary: {
      overview:
        'State of Maharashtra v. Rohan Kulkarni (C.C. No. 8914/2026) under Sections 305(a) & 331(4) BNS rests on a single nighttime identification by watchman PW-1 and a crowbar lacking chance fingerprints. MSEDCL utility logs directly contradict the claimed floodlight visibility.',
      undisputedFacts: [
        'FIR No. 0412/2026 was registered under Section 173 BNSS at 11:55 PM IST on November 3, 2026.',
        'The Finger Print Bureau found no chance prints on the seized crowbar or broken padlock.',
        'Depot CCTV Camera #4 was offline due to Feeder Line 12 outage.',
      ],
      disputedIssues: [
        'Reliability of PW-1’s nighttime identification at 11:32 PM IST during a documented MSEDCL power blackout.',
      ],
      reviewRecommendations: [
        'Summon the MSEDCL Sub-Divisional Engineer under Section 94 BNSS to formally prove Docket #MH-PW-4410 alongside a Section 63 BSA certificate.',
        'Verify whether any diesel backup generator existed at Sahyadri Auto Depot on November 3.',
      ],
    },
    assistantMessages: [],
  },
];
