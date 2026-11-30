export const studioProfile = {
  logo: "https://lh3.googleusercontent.com/aida-public/AB6AXuAP_nCHiEW0CNHpxtRE8KmT6YufiVkHM2X3EuoOWqqLDZTXHyJus7-LC6tFyLKBPBgP4y5HaUFlv00GHITvu44qwZ04GUKLyvgvNwmi0KDNdLpS0YTszdf1Kh0viPQOtlLZudKdUUAiI8E1Ip7AAVa-ONxTH8-QYggtXGGLgrW6bQFL001QN2EOZtl63hc5M2yn8vAGijt9TvHVSsGJ7No3QvxhxcuuZoJYn59mpI5Yw54GUoXXJFxXVemrOTb7wyGq_A",
};

export const pricingOptions = {
  durationRates: {
    "2 Jam": 2000000,
    "3 Jam": 2400000,
    "4 Jam": 2800000,
    "5 Jam": 3200000,
    "6 Jam": 3600000,
  },
  frameOptions: [
    {
      id: "client",
      label: "Dari Client",
      description: "Klien mengirim file layout sendiri",
      surcharge: 0,
    },
    {
      id: "timelens",
      label: "Dibuatkan oleh Timelens",
      description: "Design oleh timelens dengan 1X revisi",
      surcharge: 300000,
    },
  ],
  paperOptions: [
    {
      id: "photostrip",
      name: "Photostrip (2x6)",
      description:
        "Format strip vertikal 3 atau 4 pose ganda. Paling digemari tamu undangan.",
    },
    {
      id: "4r",
      name: "4R (4x6)",
      description:
        "Format foto penuh landscape/potrait 4R bingkai editorial elegan.",
    },
    {
      id: "photo_crack",
      name: "Photo Crack",
      description:
        "Sentuhan tepian bertekstur vintage crack premium cotton paper.",
    },
  ],
  backdropOptions: [
    { id: "clean_white", name: "Clean White" },
    { id: "glam_silver", name: "Glam Silver" },
    { id: "glam_gold", name: "Glam Gold" },
    { id: "glam_black", name: "Glam Black" },
    { id: "satin_red", name: "Satin Red" },
    { id: "velvet_green", name: "Velvet Green" },
    { id: "velvet_PINK", name: "Velvet Pink" },
    { id: "velvet_blue", name: "Velvet Blue" },
    { id: "manogani", name: "Manogani" },
    { id: "client_backdrop", name: "Dari Client" },
  ],
};

export const defaultInvoiceSettings = {
  studioName: "Timelens Photobooth Atelier",
  studioPhone: "",
  studioAddress: "",
  invoicePrefix: "TL-INV-",
  invoicePattern: "[TAHUN]/[BULAN]/[NO]",
  receiptPrefix: "TL-RCT-",
  receiptPattern: "[TAHUN]/[NO]",
  dpLabel: "Down Payment (DP 50%)",
  settleLabel: "Pelunasan H-3 Acara",
  bankName: "BCA",
  accountNum: "4971870529",
  accountName: "Elfridha Shafwatunnisa",
  bankName2: "JAGO",
  accountNum2: "108818103224",
  bankName3: "MANDIRI",
  accountNum3: "1640003054543",
  paymentInstruction:
    "Harap sertakan kode booking / nama klien pada berita transfer & konfirmasi via WhatsApp.",
  termsConditions:
    "1. Uang muka (DP) tidak dapat dikembalikan jika terjadi pembatalan sepihak.\n2. Pelunasan wajib diselesaikan maksimal H-3 sebelum hari pelaksanaan acara photobooth.\n3. Pihak Timelens Photobooth Atelier berhak mengatur jadwal setup booth 2 jam sebelum acara dimulai.",
  footerNote:
    "Terima kasih telah mempercayakan momen berharga Anda bersama Timelens Photobooth Atelier.",
  receiptTitle: "KWITANSI RESMI PELUNASAN / OFFICIAL SETTLEMENT RECEIPT",
  receiptPayerLabel: "Telah Diterima Dari (Received From)",
  receiptWordsLabel: "Sejumlah Uang (Amount in Words)",
  receiptDefaultDesc:
    "Pelunasan Sewa Photobooth Atelier & Cetak Arsip Fisik Tanpa Batas",
  includeStamp: true,
  stampColor: "bronze",
  stampText: "TIMELENS ATELIER · LUNAS / VERIFIED",
  includeSignature: true,
  handoverClauses:
    "1. Kwitansi ini merupakan bukti sah pelunasan biaya sewa photobooth Timelens Atelier.\n2. Soft file foto high-resolution akan diunggah maksimal 2x24 jam setelah acara selesai.\n3. Master photo strips fisik asli diserahkan kepada perwakilan PIC / Wedding Organizer pada saat closing booth.\n4. Tim photobooth berhak menolak pembongkaran dini tanpa konfirmasi pihak berwenang di lokasi.",
  whatsappGatewayConnected: true,
  whatsappTemplates: {
    receipt:
      "Yth. *{nama_klien}*,\n\nTerima kasih. Pembayaran pelunasan untuk tagihan *{no_invoice}* telah kami terima dengan sempurna.\n\n• Status: *LUNAS (Paid in Full)*\n• Total Terbayar: *{total_tagihan}*\n• Saldo Sisa: *Rp 0*\n\nKwitansi digital resmi bercap tanda atelier telah terbit dan dapat diunduh pada tautan berikut:\n{link_kwitansi}\n\nKoleksi potret dan tim operator kami siap menghidupkan momentum berharga Anda.\n\nSalam hangat,\n*Tim Concierge Timelens Atelier*",
    reminder:
      "Yth. *{nama_klien}*,\n\nMenyapa Anda dengan hangat dari *Timelens Atelier*.\n\nIni merupakan pengingat ramah bahwa acara Anda akan berlangsung dalam *5 hari lagi*.\n\n• No. Reservasi: *{no_invoice}*\n• Status Pembayaran: *Terkonfirmasi*\n\nJika ada koordinasi teknis lokasi atau penyesuaian kebutuhan acara, tim kami siap mendampingi melalui WhatsApp ini.\n\nSalam hormat,\n*Tim Concierge Timelens Atelier*",
  },
};
