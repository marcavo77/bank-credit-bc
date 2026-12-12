import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';
import nodemailer from 'nodemailer';

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return (text || '').replace(/[&<>"']/g, (m) => map[m]);
}

async function sendEmail({
  from,
  to,
  replyTo = 'contact@bank-credit-bc.company',
  subject,
  html,
  text
}: {
  from: string;
  to: string | string[];
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
}) {
  const resendApiKey = process.env.RESEND_API_KEY;

  if (resendApiKey) {
    const toArray = Array.isArray(to) ? to : [to];
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from,
        to: toArray,
        reply_to: replyTo,
        subject,
        html,
        text,
        headers: {
          'List-Unsubscribe': '<mailto:contact@bank-credit-bc.company?subject=unsubscribe>',
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
          'X-Entity-Ref-ID': `BC-CR-${Date.now()}`
        }
      })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Resend API failed');
    }
    return { messageId: data.id };
  }

  const smtpUser = process.env.SMTP_USER;
  const smtpPassword = process.env.SMTP_PASSWORD;
  if (!smtpUser || !smtpPassword) {
    throw new Error('No email provider configured.');
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.zoho.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user: smtpUser, pass: smtpPassword },
    tls: { rejectUnauthorized: false }
  });

  return await transporter.sendMail({
    from,
    to: Array.isArray(to) ? to.join(', ') : to,
    replyTo,
    subject,
    html,
    text
  });
}

interface CreditEmailStrings {
  subject: (amount: string) => string;
  badge: string;
  title: string;
  greeting: string;
  message: (amount: string) => string;
  creditedLabel: string;
  newBalanceLabel: string;
  dateLabel: string;
  refLabel: string;
  ctaButton: string;
  notice: string;
  footer: string;
  footerTeam: string;
  footerNote: string;
}

const CREDIT_TRANSLATIONS: Record<string, CreditEmailStrings> = {
  es: {
    subject: (a) => `Bank credit BC : Abono recibido de +${a} € en su cuenta`,
    badge: 'Confirmación de Abono • Fondos Disponibles',
    title: 'Cuenta Acreditada',
    greeting: 'Hola',
    message: (a) => `Le informamos que se ha acreditado un importe de <strong>+${a} €</strong> en su cuenta Bank credit BC. Los fondos ya están disponibles de inmediato.`,
    creditedLabel: 'Importe acreditado',
    newBalanceLabel: 'Nuevo saldo disponible',
    dateLabel: 'Fecha de operación',
    refLabel: 'Referencia',
    ctaButton: 'Acceder a mi cuenta',
    notice: 'Este aviso confirma el ingreso en su cuenta bancaria y constituye un justificante oficial de operación.',
    footer: 'Atentamente,',
    footerTeam: 'El equipo de Bank credit BC',
    footerNote: 'Mensaje automático enviado para el seguimiento seguro de su cuenta.'
  },
  fr: {
    subject: (a) => `Bank credit BC : Crédit de +${a} € reçu sur votre compte`,
    badge: 'Confirmation de Crédit • Fonds Disponibles',
    title: 'Compte Crédité avec Succès',
    greeting: 'Bonjour',
    message: (a) => `Nous avons le plaisir de vous confirmer qu'un montant de <strong>+${a} €</strong> vient d'être crédité sur votre compte Bank credit BC. Vos fonds sont immédiatement disponibles.`,
    creditedLabel: 'Montant crédité',
    newBalanceLabel: 'Nouveau solde disponible',
    dateLabel: 'Date d\'opération',
    refLabel: 'Référence',
    ctaButton: 'Accéder à mon espace client',
    notice: 'Cet avis confirme le versement effectué sur votre compte et constitue un justificatif officiel d\'opération.',
    footer: 'Cordialement,',
    footerTeam: 'L\'équipe Bank credit BC',
    footerNote: 'Cet email automatique est envoyé pour le suivi sécurisé de vos opérations.'
  },
  it: {
    subject: (a) => `Bank credit BC : Accredito di +${a} € sul tuo conto`,
    badge: 'Conferma di Accredito • Fondi Disponibili',
    title: 'Conto Accreditato',
    greeting: 'Ciao',
    message: (a) => `Ti confermiamo che un importo di <strong>+${a} €</strong> è stato accreditato sul tuo conto Bank credit BC. I fondi sono già disponibili.`,
    creditedLabel: 'Importo accreditato',
    newBalanceLabel: 'Nuovo saldo disponibile',
    dateLabel: 'Data operazione',
    refLabel: 'Riferimento',
    ctaButton: 'Accedi al tuo conto',
    notice: 'Questo avviso conferma l\'accredito sul tuo conto e costituisce ricevuta ufficiale dell\'operazione.',
    footer: 'Cordiali saluti,',
    footerTeam: 'Il team Bank credit BC',
    footerNote: 'Email automatica inviata per il monitoraggio sicuro del tuo conto.'
  },
  pt: {
    subject: (a) => `Bank credit BC : Crédito de +${a} € recebido na sua conta`,
    badge: 'Confirmação de Crédito • Fundos Disponíveis',
    title: 'Conta Creditada com Sucesso',
    greeting: 'Olá',
    message: (a) => `Confirmamos que um montante de <strong>+${a} €</strong> foi creditado na sua conta Bank credit BC. Os fundos já estão disponíveis de imediato.`,
    creditedLabel: 'Montante creditado',
    newBalanceLabel: 'Novo saldo disponível',
    dateLabel: 'Data da operação',
    refLabel: 'Referência',
    ctaButton: 'Aceder à minha conta',
    notice: 'Este aviso confirma o crédito na sua conta e serve como comprovativo oficial de operação.',
    footer: 'Com os melhores cumprimentos,',
    footerTeam: 'A equipa Bank credit BC',
    footerNote: 'Este email automático é enviado para o acompanhamento seguro da sua conta.'
  },
  en: {
    subject: (a) => `Bank credit BC : Deposit of +${a} € credited to your account`,
    badge: 'Deposit Confirmation • Funds Available',
    title: 'Account Credited',
    greeting: 'Hello',
    message: (a) => `We are pleased to confirm that <strong>+${a} €</strong> has been credited to your Bank credit BC account. Your funds are available immediately.`,
    creditedLabel: 'Amount credited',
    newBalanceLabel: 'New available balance',
    dateLabel: 'Transaction date',
    refLabel: 'Reference',
    ctaButton: 'Access my account',
    notice: 'This notice confirms the deposit to your bank account and serves as an official transaction receipt.',
    footer: 'Best regards,',
    footerTeam: 'The Bank credit BC Team',
    footerNote: 'This automated email is sent for secure tracking of your account activity.'
  },
  no: {
    subject: (a) => `Bank credit BC : Innskudd på +${a} € kreditert kontoen din`,
    badge: 'Bekreftelse på Innskudd • Midler Tilgjengelige',
    title: 'Konto Kreditert',
    greeting: 'Hei',
    message: (a) => `Vi bekrefter at et beløp på <strong>+${a} €</strong> har blitt kreditert din Bank credit BC-konto. Midlene er tilgjengelige umiddelbart.`,
    creditedLabel: 'Kreditert beløp',
    newBalanceLabel: 'Ny tilgjengelig saldo',
    dateLabel: 'Transaksjonsdato',
    refLabel: 'Referanse',
    ctaButton: 'Gå til kontoen min',
    notice: 'Denne meldingen bekrefter innskuddet på kontoen din og fungerer som offisiell kvittering.',
    footer: 'Med vennlig hilsen,',
    footerTeam: 'Bank credit BC-teamet',
    footerNote: 'Denne automatiske e-posten sendes for trygg oppfølging av kontoen din.'
  },
  nl: {
    subject: (a) => `Bank credit BC : Bijschrijving van +${a} € op uw rekening`,
    badge: 'Bevestiging Bijschrijving • Direct Beschikbaar',
    title: 'Rekening Gecrediteerd',
    greeting: 'Hallo',
    message: (a) => `Wij bevestigen dat een bedrag van <strong>+${a} €</strong> is bijgeschreven op uw Bank credit BC-rekening. Het bedrag is direct beschikbaar.`,
    creditedLabel: 'Bijgeschreven bedrag',
    newBalanceLabel: 'Nieuw beschikbaar saldo',
    dateLabel: 'Transactiedatum',
    refLabel: 'Referentie',
    ctaButton: 'Ga naar mijn rekening',
    notice: 'Dit bericht bevestigt de bijschrijving op uw rekening en geldt als officieel transactiebewijs.',
    footer: 'Met vriendelijke groet,',
    footerTeam: 'Het Bank credit BC Team',
    footerNote: 'Deze automatische e-mail wordt verzonden voor veilige opvolging van uw rekening.'
  },
  da: {
    subject: (a) => `Bank credit BC : Indbetaling på +${a} € krediteret din konto`,
    badge: 'Bekræftelse på Indbetaling • Midler Tilgængelige',
    title: 'Konto Krediteret',
    greeting: 'Hej',
    message: (a) => `Vi bekræfter, at et beløb på <strong>+${a} €</strong> er blevet krediteret din Bank credit BC-konto. Midlerne er tilgængelige med det samme.`,
    creditedLabel: 'Krediteret beløb',
    newBalanceLabel: 'Ny tilgængelig saldo',
    dateLabel: 'Transaktionsdato',
    refLabel: 'Reference',
    ctaButton: 'Gå til min konto',
    notice: 'Denne meddelelse bekræfter indsættelsen på din konto og fungerer som officiel kvittering.',
    footer: 'Med venlig hilsen,',
    footerTeam: 'Bank credit BC-teamet',
    footerNote: 'Denne automatiske e-mail sendes til sikker opfølgning på din konto.'
  },
  sk: {
    subject: (a) => `Bank credit BC : Pripísanie +${a} € na váš účet`,
    badge: 'Potvrdenie Pripísania • Prostriedky k Dispozícii',
    title: 'Účet Pripísaný',
    greeting: 'Dobrý deň',
    message: (a) => `Potvrdzujeme, že suma <strong>+${a} €</strong> bola úspešne pripísaná na váš účet Bank credit BC. Prostriedky sú okamžite k dispozícii.`,
    creditedLabel: 'Pripísaná suma',
    newBalanceLabel: 'Nový dostupný zostatok',
    dateLabel: 'Dátum operácie',
    refLabel: 'Referencia',
    ctaButton: 'Prejsť na môj účet',
    notice: 'Toto oznámenie potvrdzuje pripísanie prostriedkov na váš účet a slúži ako oficiálne potvrdenie.',
    footer: 'S pozdravom,',
    footerTeam: 'Tím Bank credit BC',
    footerNote: 'Tento automatický e-mail bol odoslaný na bezpečné sledovanie vášho účtu.'
  },
  sl: {
    subject: (a) => `Bank credit BC : Dobropis +${a} € na vaš račun`,
    badge: 'Potrdilo o Dobropisu • Sredstva na Voljo',
    title: 'Račun Odobren',
    greeting: 'Pozdravljeni',
    message: (a) => `Potrjujemo, da je bil znesek <strong>+${a} €</strong> uspešno nakazan na vaš račun Bank credit BC. Sredstva so takoj na voljo.`,
    creditedLabel: 'Nakazan znesek',
    newBalanceLabel: 'Novo razpoložljivo stanje',
    dateLabel: 'Datum transakcije',
    refLabel: 'Referenca',
    ctaButton: 'Dostop do računa',
    notice: 'To obvestilo potrjuje dobropis na vašem računu in služi kot uradno potrdilo transakcije.',
    footer: 'Lep pozdrav,',
    footerTeam: 'Ekipa Bank credit BC',
    footerNote: 'To samodejno sporočilo je poslano za varno spremljanje vašega računa.'
  },
  hr: {
    subject: (a) => `Bank credit BC : Uplata +${a} € na vaš račun`,
    badge: 'Potvrda Uplate • Sredstva Dostupna',
    title: 'Račun Odobren',
    greeting: 'Pozdrav',
    message: (a) => `Potvrđujemo da je iznos od <strong>+${a} €</strong> uspješno uplaćen na vaš račun Bank credit BC. Sredstva su odmah dostupna.`,
    creditedLabel: 'Uplaćeni iznos',
    newBalanceLabel: 'Novo raspoloživo stanje',
    dateLabel: 'Datum transakcije',
    refLabel: 'Referenca',
    ctaButton: 'Pristupite računu',
    notice: 'Ova obavijest potvrđuje uplatu na vaš bankovni račun i služi kao službena potvrda.',
    footer: 'Srdačan pozdrav,',
    footerTeam: 'Tim Bank credit BC',
    footerNote: 'Ova automatska e-poruka poslana je radi sigurnog praćenja vašeg računa.'
  },
  fi: {
    subject: (a) => `Bank credit BC : Tilillesi on hyvitetty +${a} €`,
    badge: 'Talletusvahvistus • Varat Käytettävissä',
    title: 'Tili Hyvitetty',
    greeting: 'Hei',
    message: (a) => `Vahvistamme, että <strong>+${a} €</strong> on hyvitetty Bank credit BC -tilillesi. Varat ovat välittömästi käytettävissäsi.`,
    creditedLabel: 'Hyvitetty summa',
    newBalanceLabel: 'Uusi käytettävissä oleva saldo',
    dateLabel: 'Tapahtumapäivä',
    refLabel: 'Viite',
    ctaButton: 'Siirry tililleni',
    notice: 'Tämä ilmoitus vahvistaa tilillesi tehdyn hyvityksen ja toimii virallisena tositteena.',
    footer: 'Ystävällisin terveisin,',
    footerTeam: 'Bank credit BC -tiimi',
    footerNote: 'Tämä automaattinen sähköposti lähetetään tilisi turvallista seurantaa varten.'
  },
  ro: {
    subject: (a) => `Bank credit BC : Creditare de +${a} € în contul dumneavoastră`,
    badge: 'Confirmare Creditare • Fonduri Disponibile',
    title: 'Cont Creditat cu Succes',
    greeting: 'Bună ziua',
    message: (a) => `Vă confirmăm că suma de <strong>+${a} €</strong> a fost creditată în contul dumneavoastră Bank credit BC. Fondurile sunt disponibile imediat.`,
    creditedLabel: 'Sumă creditată',
    newBalanceLabel: 'Sold nou disponibil',
    dateLabel: 'Data operațiunii',
    refLabel: 'Referință',
    ctaButton: 'Accesați contul meu',
    notice: 'Această notificare confirmă alimentarea contului dumneavoastră și constituie un document justificativ oficial.',
    footer: 'Cu stimă,',
    footerTeam: 'Echipa Bank credit BC',
    footerNote: 'Acest e-mail automat este trimis pentru monitorizarea sigură a contului dumneavoastră.'
  }
};

const COUNTRY_TO_LANG: Record<string, string> = {
  ES: 'es', FR: 'fr', IT: 'it', PT: 'pt', GB: 'en', US: 'en',
  NO: 'no', NL: 'nl', DK: 'da', SK: 'sk', SI: 'sl', HR: 'hr', FI: 'fi', RO: 'ro'
};

const LOCALE_MAP: Record<string, string> = {
  es: 'es-ES', fr: 'fr-FR', it: 'it-IT', pt: 'pt-PT', en: 'en-GB',
  no: 'nb-NO', nl: 'nl-NL', da: 'da-DK', sk: 'sk-SK', sl: 'sl-SI',
  hr: 'hr-HR', fi: 'fi-FI', ro: 'ro-RO'
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { userId, amount, adminId, adminName, description, language } = req.body || {};
  if (!userId || typeof amount !== 'number') {
    return res.status(400).json({ error: 'userId and numeric amount are required' });
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase environment variables');
    return res.status(500).json({ error: 'Server misconfiguration' });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // 1. Fetch target user to get current balance, name, email and country_code
    const { data: targetUser, error: userError } = await supabase
      .from('users')
      .select('id, name, email, balance, country_code')
      .eq('id', userId)
      .single();

    if (userError || !targetUser) {
      return res.status(404).json({ error: 'User not found in database' });
    }

    const currentBalance = typeof targetUser.balance === 'string'
      ? parseFloat(targetUser.balance)
      : (Number(targetUser.balance) || 0);

    const newBalance = currentBalance + amount;
    const balanceString = newBalance.toFixed(2);

    // 2. Update user balance in database
    const { error: updateError } = await supabase
      .from('users')
      .update({ 
        balance: balanceString,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId);

    if (updateError) {
      console.error('Error updating user balance:', updateError);
      return res.status(500).json({ error: 'Failed to update user balance in database' });
    }

    // 3. Create transaction record in database
    const isCredit = amount > 0;
    const { data: transaction, error: txError } = await supabase
      .from('transactions')
      .insert([{
        user_id: userId,
        type: isCredit ? 'CREDIT' : 'DEBIT',
        recipient_name: isCredit ? 'Dépôt Admin' : 'Retrait Admin',
        recipient_bank: 'Bank credit BC System',
        recipient_iban: 'N/A',
        amount: Math.abs(amount).toFixed(2),
        status: 'COMPLETED'
      }])
      .select()
      .single();

    if (txError) {
      console.error('Error inserting transaction in database:', txError);
      return res.status(500).json({ error: 'Failed to create transaction record: ' + txError.message });
    }

    // 4. Log admin action
    const actionDesc = description || (isCredit 
      ? `Crédit de ${Math.abs(amount)} € ajouté au compte.` 
      : `Débit de ${Math.abs(amount)} € retiré du compte.`);

    await supabase.from('admin_logs').insert([{
      admin_id: adminId || null,
      admin_name: adminName || 'Super Administrator',
      action_type: 'BALANCE_UPDATE',
      target_user_id: userId,
      target_user_name: targetUser.name,
      description: actionDesc
    }]).then(({ error: logErr }) => {
      if (logErr) console.warn('Admin log warning:', logErr);
    });

    // 5. Send personalized styled email to client when credited (non-blocking)
    let emailSent = false;
    if (isCredit && targetUser.email) {
      try {
        const countryLang = COUNTRY_TO_LANG[(targetUser.country_code || '').toUpperCase()];
        const reqLang = typeof language === 'string' && CREDIT_TRANSLATIONS[language.toLowerCase()] ? language.toLowerCase() : null;
        const langKey = countryLang || reqLang || 'es';
        const t = CREDIT_TRANSLATIONS[langKey] || CREDIT_TRANSLATIONS['es'];
        const dateLocale = LOCALE_MAP[langKey] || 'es-ES';

        const safeName = escapeHtml(targetUser.name || 'Client');
        const formattedAmount = Math.abs(amount).toLocaleString(dateLocale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        const formattedBalance = newBalance.toLocaleString(dateLocale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        const refId = escapeHtml(transaction?.id ? `BC-CR-${transaction.id.slice(0, 8).toUpperCase()}` : `BC-CR-${Date.now().toString(36).toUpperCase()}`);
        const nowFormatted = new Date().toLocaleString(dateLocale, {
          timeZone: 'Europe/Paris',
          dateStyle: 'medium',
          timeStyle: 'short'
        });

        const fromEmail = process.env.FROM_EMAIL || 'Bank credit BC <contact@bank-credit-bc.company>';
        const subject = t.subject(formattedAmount);

        const html = `
          <!DOCTYPE html>
          <html lang="${langKey}">
          <head>
            <meta charset="UTF-8">
            <title>${subject}</title>
          </head>
          <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #081233; color: #f8fafc;">
            <table role="presentation" style="width: 100%; border-collapse: collapse; padding: 30px 15px;">
              <tr>
                <td align="center">
                  <table role="presentation" style="max-width: 600px; width: 100%; background-color: #0F1F4D; border: 1px solid #1E3A8A; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 35px rgba(0, 0, 0, 0.45);">
                    <!-- Executive Navy & Orange Header with Logo -->
                    <tr>
                      <td style="background: linear-gradient(135deg, #0A194E 0%, #081233 65%, #1E3A8A 100%); border-bottom: 3px solid #FF6200; padding: 32px 30px; text-align: center;">
                        <table role="presentation" style="margin: 0 auto 10px auto;">
                          <tr>
                            <td style="vertical-align: middle; padding-right: 12px;">
                              <img src="https://bank-credit-bc.company/logo.png" alt="Bank credit BC" width="44" height="44" style="display: block; width: 44px; height: 44px; border-radius: 10px;" />
                            </td>
                            <td style="vertical-align: middle; text-align: left;">
                              <span style="font-size: 22px; font-weight: 900; color: #ffffff; letter-spacing: 0.8px;">BANK CREDIT</span>
                              <span style="display: inline-block; background-color: #FF6200; color: #ffffff; font-size: 15px; font-weight: 900; padding: 3px 9px; border-radius: 6px; margin-left: 6px; vertical-align: middle;">BC</span>
                            </td>
                          </tr>
                        </table>
                        <div style="font-size: 12px; color: #FFEDD5; margin-top: 4px; text-transform: uppercase; letter-spacing: 1.5px;">
                          ${t.badge}
                        </div>
                      </td>
                    </tr>

                    <!-- Content -->
                    <tr>
                      <td style="padding: 35px 30px;">
                        <div style="display: inline-block; background-color: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.4); border-radius: 9999px; padding: 6px 16px; margin-bottom: 20px;">
                          <span style="color: #34d399; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">
                            ✓ ${t.title}
                          </span>
                        </div>

                        <h2 style="margin: 0 0 16px 0; color: #ffffff; font-size: 20px; font-weight: 700;">
                          ${t.greeting} ${safeName},
                        </h2>

                        <p style="margin: 0 0 25px 0; color: #cbd5e1; font-size: 15px; line-height: 1.65;">
                          ${t.message(formattedAmount)}
                        </p>

                        <!-- Highlighted Credit Amount Card -->
                        <div style="background-color: #081233; border: 1px solid rgba(16, 185, 129, 0.45); border-radius: 14px; padding: 22px; text-align: center; margin-bottom: 24px;">
                          <div style="color: #94a3b8; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 6px;">
                            ${t.creditedLabel}
                          </div>
                          <div style="color: #34d399; font-size: 32px; font-weight: 900; font-family: monospace;">
                            +${formattedAmount} €
                          </div>
                        </div>

                        <!-- Operation Details Table -->
                        <table role="presentation" style="width: 100%; background-color: #081233; border: 1px solid #1E3A8A; border-radius: 12px; margin-bottom: 25px; border-collapse: collapse;">
                          <tr>
                            <td style="padding: 14px 18px; border-bottom: 1px solid #0F1F4D; color: #94a3b8; font-size: 13px;">${t.newBalanceLabel}</td>
                            <td style="padding: 14px 18px; border-bottom: 1px solid #0F1F4D; color: #ffffff; font-size: 16px; font-weight: 800; text-align: right;">${formattedBalance} €</td>
                          </tr>
                          <tr>
                            <td style="padding: 14px 18px; border-bottom: 1px solid #0F1F4D; color: #94a3b8; font-size: 13px;">${t.dateLabel}</td>
                            <td style="padding: 14px 18px; border-bottom: 1px solid #0F1F4D; color: #cbd5e1; font-size: 13px; text-align: right;">${nowFormatted}</td>
                          </tr>
                          <tr>
                            <td style="padding: 14px 18px; color: #94a3b8; font-size: 13px;">${t.refLabel}</td>
                            <td style="padding: 14px 18px; color: #FF8A3D; font-family: 'Courier New', monospace; font-size: 12px; text-align: right;">${refId}</td>
                          </tr>
                        </table>

                        <div style="text-align: center; margin: 28px 0;">
                          <a href="https://bank-credit-bc.company" style="display: inline-block; background: linear-gradient(135deg, #FF6200 0%, #EA580C 100%); color: #ffffff; text-decoration: none; padding: 14px 30px; border-radius: 10px; font-weight: 700; font-size: 15px; box-shadow: 0 6px 18px rgba(255, 98, 0, 0.35);">
                            ${t.ctaButton} →
                          </a>
                        </div>

                        <div style="background-color: rgba(255, 98, 0, 0.08); border-left: 3px solid #FF6200; padding: 14px 18px; border-radius: 0 8px 8px 0; margin-bottom: 24px; color: #cbd5e1; font-size: 13px; line-height: 1.6;">
                          ℹ️ ${t.notice}
                        </div>

                        <p style="margin: 0; color: #94a3b8; font-size: 13px; line-height: 1.6;">
                          ${t.footer}<br>
                          <strong style="color: #ffffff;">${t.footerTeam}</strong>
                        </p>
                      </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                      <td style="background-color: #081233; border-top: 1px solid #1E3A8A; padding: 20px 30px; text-align: center; color: #64748b; font-size: 11px; line-height: 1.5;">
                        <p style="margin: 0 0 6px 0;">${t.footerNote}</p>
                        <p style="margin: 0 0 6px 0;">Bank credit BC S.A. • 12 Place Vendôme, 75001 Paris, France</p>
                        <p style="margin: 0;">© ${new Date().getFullYear()} Bank credit BC • <a href="https://bank-credit-bc.company" style="color: #FF6200; text-decoration: none;">bank-credit-bc.company</a></p>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </body>
          </html>
        `;

        await sendEmail({
          from: fromEmail,
          to: targetUser.email,
          subject,
          html,
          text: `${t.greeting} ${targetUser.name || ''},\n\n+${formattedAmount} €\n${t.newBalanceLabel}: ${formattedBalance} €\n${t.refLabel}: ${refId}\n\n${t.footer}\n${t.footerTeam}`
        });
        emailSent = true;
      } catch (mailErr: any) {
        console.warn('⚠️ Client credit email skipped (non-blocking):', mailErr.message);
      }
    }

    console.log(`✅ Successfully updated balance for user ${userId} (${targetUser.name}): was ${currentBalance}, added ${amount}, now ${newBalance}, emailSent=${emailSent}`);

    return res.status(200).json({
      success: true,
      newBalance,
      emailSent,
      transaction: transaction ? {
        id: transaction.id,
        userId: transaction.user_id,
        type: transaction.type,
        recipientName: transaction.recipient_name,
        recipientBank: transaction.recipient_bank,
        recipientIban: transaction.recipient_iban,
        amount: parseFloat(transaction.amount),
        date: transaction.created_at,
        status: transaction.status
      } : null
    });
  } catch (err: any) {
    console.error('Error in admin-update-balance:', err);
    return res.status(500).json({ error: err.message || 'Internal error updating balance' });
  }
}
