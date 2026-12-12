import type { VercelRequest, VercelResponse } from '@vercel/node';
import nodemailer from 'nodemailer';

// Helper function to escape HTML to prevent XSS
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

// Helper to send email via Resend API or Nodemailer
async function sendEmail({
  from,
  to,
  replyTo,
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
        ...(replyTo ? { reply_to: replyTo } : {}),
        subject,
        html,
        text
      })
    });

    const data = await res.json();
    if (!res.ok) {
      console.error('❌ Resend API welcome error:', data);
      throw new Error(data.message || 'Resend API failed');
    }
    return { messageId: data.id };
  }

  // Fallback to Nodemailer
  const smtpUser = process.env.SMTP_USER;
  const smtpPassword = process.env.SMTP_PASSWORD;
  if (!smtpUser || !smtpPassword) {
    throw new Error('No email provider configured. Please set RESEND_API_KEY or SMTP credentials.');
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

// Translations for welcome email (to be replaced with translations.ts import if needed)
const WELCOME_EMAIL_TRANSLATIONS: Record<string, Record<string, string>> = {
  fr: {
    subject: 'Bienvenue chez Bank credit BC - Votre compte a été créé avec succès',
    greeting: 'Bonjour',
    title: 'Bienvenue chez Bank credit BC !',
    message1: 'Félicitations ! Votre compte Bank credit BC a été créé avec succès.',
    message2: 'Vous pouvez maintenant accéder à votre espace client et profiter de tous nos services bancaires innovants.',
    message3: 'Voici quelques informations importantes concernant votre compte :',
    accountCreated: 'Votre compte a été créé avec succès',
    nextSteps: 'Prochaines étapes',
    nextStepsDesc: 'Connectez-vous à votre compte pour commencer à utiliser nos services.',
    loginButton: 'Se connecter',
    support: 'Besoin d\'aide ?',
    supportDesc: 'Notre équipe est là pour vous accompagner. N\'hésitez pas à nous contacter si vous avez des questions.',
    footer: 'Cordialement,',
    footerTeam: 'L\'équipe Bank credit BC',
    footerNote: 'Cet email a été envoyé automatiquement. Veuillez ne pas répondre à cet email.'
  },
  en: {
    subject: 'Welcome to Bank credit BC - Your account has been successfully created',
    greeting: 'Hello',
    title: 'Welcome to Bank credit BC!',
    message1: 'Congratulations! Your Bank credit BC account has been successfully created.',
    message2: 'You can now access your client area and enjoy all our innovative banking services.',
    message3: 'Here are some important information about your account:',
    accountCreated: 'Your account has been successfully created',
    nextSteps: 'Next Steps',
    nextStepsDesc: 'Log in to your account to start using our services.',
    loginButton: 'Log in',
    support: 'Need Help?',
    supportDesc: 'Our team is here to assist you. Feel free to contact us if you have any questions.',
    footer: 'Best regards,',
    footerTeam: 'The Bank credit BC Team',
    footerNote: 'This email was sent automatically. Please do not reply to this email.'
  },
  es: {
    subject: 'Bienvenido a Bank credit BC - Su cuenta ha sido creada con éxito',
    greeting: 'Hola',
    title: '¡Bienvenido a Bank credit BC!',
    message1: '¡Felicitaciones! Su cuenta de Bank credit BC ha sido creada con éxito.',
    message2: 'Ahora puede acceder a su área de cliente y disfrutar de todos nuestros servicios bancarios innovadores.',
    message3: 'Aquí hay información importante sobre su cuenta:',
    accountCreated: 'Su cuenta ha sido creada con éxito',
    nextSteps: 'Próximos pasos',
    nextStepsDesc: 'Inicie sesión en su cuenta para comenzar a usar nuestros servicios.',
    loginButton: 'Iniciar sesión',
    support: '¿Necesita ayuda?',
    supportDesc: 'Nuestro equipo está aquí para ayudarle. No dude en contactarnos si tiene alguna pregunta.',
    footer: 'Saludos cordiales,',
    footerTeam: 'El equipo de Bank credit BC',
    footerNote: 'Este correo electrónico fue enviado automáticamente. Por favor, no responda a este correo.'
  },
  de: {
    subject: 'Willkommen bei Bank credit BC - Ihr Konto wurde erfolgreich erstellt',
    greeting: 'Hallo',
    title: 'Willkommen bei Bank credit BC!',
    message1: 'Herzlichen Glückwunsch! Ihr Bank credit BC-Konto wurde erfolgreich erstellt.',
    message2: 'Sie können jetzt auf Ihren Kundenbereich zugreifen und alle unsere innovativen Bankdienstleistungen nutzen.',
    message3: 'Hier sind wichtige Informationen zu Ihrem Konto:',
    accountCreated: 'Ihr Konto wurde erfolgreich erstellt',
    nextSteps: 'Nächste Schritte',
    nextStepsDesc: 'Melden Sie sich in Ihrem Konto an, um unsere Dienstleistungen zu nutzen.',
    loginButton: 'Anmelden',
    support: 'Brauchen Sie Hilfe?',
    supportDesc: 'Unser Team steht Ihnen zur Verfügung. Kontaktieren Sie uns gerne, wenn Sie Fragen haben.',
    footer: 'Mit freundlichen Grüßen,',
    footerTeam: 'Das Bank credit BC Team',
    footerNote: 'Diese E-Mail wurde automatisch gesendet. Bitte antworten Sie nicht auf diese E-Mail.'
  },
  it: {
    subject: 'Benvenuto in Bank credit BC - Il tuo account è stato creato con successo',
    greeting: 'Ciao',
    title: 'Benvenuto in Bank credit BC!',
    message1: 'Congratulazioni! Il tuo account Bank credit BC è stato creato con successo.',
    message2: 'Ora puoi accedere alla tua area clienti e godere di tutti i nostri servizi bancari innovativi.',
    message3: 'Ecco alcune informazioni importanti sul tuo account:',
    accountCreated: 'Il tuo account è stato creato con successo',
    nextSteps: 'Prossimi passi',
    nextStepsDesc: 'Accedi al tuo account per iniziare a utilizzare i nostri servizi.',
    loginButton: 'Accedi',
    support: 'Hai bisogno di aiuto?',
    supportDesc: 'Il nostro team è qui per assisterti. Non esitare a contattarci se hai domande.',
    footer: 'Cordiali saluti,',
    footerTeam: 'Il team Bank credit BC',
    footerNote: 'Questa email è stata inviata automaticamente. Si prega di non rispondere a questa email.'
  },
  pt: {
    subject: 'Bem-vindo ao Bank credit BC - Sua conta foi criada com sucesso',
    greeting: 'Olá',
    title: 'Bem-vindo ao Bank credit BC!',
    message1: 'Parabéns! Sua conta Bank credit BC foi criada com sucesso.',
    message2: 'Agora você pode acessar sua área de cliente e desfrutar de todos os nossos serviços bancários inovadores.',
    message3: 'Aqui estão algumas informações importantes sobre sua conta:',
    accountCreated: 'Sua conta foi criada com sucesso',
    nextSteps: 'Próximos passos',
    nextStepsDesc: 'Faça login em sua conta para começar a usar nossos serviços.',
    loginButton: 'Fazer login',
    support: 'Precisa de ajuda?',
    supportDesc: 'Nossa equipe está aqui para ajudá-lo. Sinta-se à vontade para nos contatar se tiver alguma dúvida.',
    footer: 'Atenciosamente,',
    footerTeam: 'A equipe Bank credit BC',
    footerNote: 'Este e-mail foi enviado automaticamente. Por favor, não responda a este e-mail.'
  },
  nl: {
    subject: 'Welkom bij Bank credit BC - Uw account is succesvol aangemaakt',
    greeting: 'Hallo',
    title: 'Welkom bij Bank credit BC!',
    message1: 'Gefeliciteerd! Uw Bank credit BC-account is succesvol aangemaakt.',
    message2: 'U kunt nu toegang krijgen tot uw klantenruimte en genieten van al onze innovatieve bankdiensten.',
    message3: 'Hier is belangrijke informatie over uw account:',
    accountCreated: 'Uw account is succesvol aangemaakt',
    nextSteps: 'Volgende stappen',
    nextStepsDesc: 'Log in op uw account om onze diensten te gebruiken.',
    loginButton: 'Inloggen',
    support: 'Hulp nodig?',
    supportDesc: 'Ons team staat klaar om u te helpen. Neem gerust contact met ons op als u vragen heeft.',
    footer: 'Met vriendelijke groet,',
    footerTeam: 'Het Bank credit BC Team',
    footerNote: 'Deze e-mail is automatisch verzonden. Gelieve niet te antwoorden op deze e-mail.'
  },
  ru: {
    subject: 'Добро пожаловать в Bank credit BC - Ваш счет успешно создан',
    greeting: 'Здравствуйте',
    title: 'Добро пожаловать в Bank credit BC!',
    message1: 'Поздравляем! Ваш счет Bank credit BC успешно создан.',
    message2: 'Теперь вы можете получить доступ к своей клиентской зоне и пользоваться всеми нашими инновационными банковскими услугами.',
    message3: 'Вот важная информация о вашем счете:',
    accountCreated: 'Ваш счет успешно создан',
    nextSteps: 'Следующие шаги',
    nextStepsDesc: 'Войдите в свой аккаунт, чтобы начать пользоваться нашими услугами.',
    loginButton: 'Войти',
    support: 'Нужна помощь?',
    supportDesc: 'Наша команда готова помочь вам. Не стесняйтесь обращаться к нам, если у вас есть вопросы.',
    footer: 'С уважением,',
    footerTeam: 'Команда Bank credit BC',
    footerNote: 'Это письмо было отправлено автоматически. Пожалуйста, не отвечайте на это письмо.'
  },
  zh: {
    subject: '欢迎加入 Bank credit BC - 您的账户已成功创建',
    greeting: '您好',
    title: '欢迎加入 Bank credit BC！',
    message1: '恭喜！您的 Bank credit BC 账户已成功创建。',
    message2: '您现在可以访问您的客户区域并享受我们所有创新的银行服务。',
    message3: '以下是您账户的重要信息：',
    accountCreated: '您的账户已成功创建',
    nextSteps: '下一步',
    nextStepsDesc: '登录您的账户以开始使用我们的服务。',
    loginButton: '登录',
    support: '需要帮助？',
    supportDesc: '我们的团队随时为您提供帮助。如果您有任何问题，请随时与我们联系。',
    footer: '此致敬礼，',
    footerTeam: 'Bank credit BC 团队',
    footerNote: '此邮件是自动发送的。请不要回复此邮件。'
  },
  ja: {
    subject: 'Bank credit BCへようこそ - アカウントが正常に作成されました',
    greeting: 'こんにちは',
    title: 'Bank credit BCへようこそ！',
    message1: 'おめでとうございます！Bank credit BCアカウントが正常に作成されました。',
    message2: 'これで、クライアントエリアにアクセスし、革新的な銀行サービスをすべて利用できます。',
    message3: 'アカウントに関する重要な情報は以下のとおりです：',
    accountCreated: 'アカウントが正常に作成されました',
    nextSteps: '次のステップ',
    nextStepsDesc: 'アカウントにログインして、サービスを利用し始めてください。',
    loginButton: 'ログイン',
    support: 'サポートが必要ですか？',
    supportDesc: '私たちのチームがサポートいたします。ご質問がございましたら、お気軽にお問い合わせください。',
    footer: '敬具、',
    footerTeam: 'Bank credit BCチーム',
    footerNote: 'このメールは自動送信されました。このメールに返信しないでください。'
  },
  ar: {
    subject: 'مرحباً بك في Bank credit BC - تم إنشاء حسابك بنجاح',
    greeting: 'مرحباً',
    title: 'مرحباً بك في Bank credit BC!',
    message1: 'تهانينا! تم إنشاء حساب Bank credit BC الخاص بك بنجاح.',
    message2: 'يمكنك الآن الوصول إلى مساحة العميل والاستمتاع بجميع خدماتنا المصرفية المبتكرة.',
    message3: 'إليك بعض المعلومات المهمة حول حسابك:',
    accountCreated: 'تم إنشاء حسابك بنجاح',
    nextSteps: 'الخطوات التالية',
    nextStepsDesc: 'قم بتسجيل الدخول إلى حسابك لبدء استخدام خدماتنا.',
    loginButton: 'تسجيل الدخول',
    support: 'تحتاج إلى مساعدة؟',
    supportDesc: 'فريقنا هنا لمساعدتك. لا تتردد في الاتصال بنا إذا كان لديك أي أسئلة.',
    footer: 'مع أطيب التحيات،',
    footerTeam: 'فريق Bank credit BC',
    footerNote: 'تم إرسال هذا البريد الإلكتروني تلقائياً. يرجى عدم الرد على هذا البريد الإلكتروني.'
  },
  no: {
    subject: 'Velkommen til Bank credit BC - Kontoen din er opprettet',
    greeting: 'Hei',
    title: 'Velkommen til Bank credit BC!',
    message1: 'Gratulerer! Din Bank credit BC-konto er nå opprettet.',
    message2: 'Du kan nå logge inn i kundeportalen og benytte alle våre moderne banktjenester.',
    message3: 'Her er viktig informasjon om kontoen din:',
    accountCreated: 'Kontoen din er opprettet',
    nextSteps: 'Neste steg',
    nextStepsDesc: 'Logg inn på kontoen din for å begynne å bruke tjenestene våre.',
    loginButton: 'Logg inn',
    support: 'Trenger du hjelp?',
    supportDesc: 'Teamet vårt er her for å hjelpe deg. Ta gjerne kontakt med oss hvis du har spørsmål.',
    footer: 'Med vennlig hilsen,',
    footerTeam: 'Bank credit BC-teamet',
    footerNote: 'Denne e-posten ble sendt automatisk. Vennligst ikke svar på denne e-posten.'
  },
  da: {
    subject: 'Velkommen til Bank credit BC - Din konto er oprettet',
    greeting: 'Hej',
    title: 'Velkommen til Bank credit BC!',
    message1: 'Tillykke! Din Bank credit BC-konto er nu oprettet.',
    message2: 'Du har nu adgang til dit kundeområde og kan benytte alle vores innovative banktjenester.',
    message3: 'Her er vigtige oplysninger om din konto:',
    accountCreated: 'Din konto er oprettet',
    nextSteps: 'Næste skridt',
    nextStepsDesc: 'Log ind på din konto for at komme i gang med vores tjenester.',
    loginButton: 'Log ind',
    support: 'Har du brug for hjælp?',
    supportDesc: 'Vores team står klar til at hjælpe dig. Kontakt os endelig, hvis du har spørgsmål.',
    footer: 'Med venlig hilsen,',
    footerTeam: 'Bank credit BC-teamet',
    footerNote: 'Denne e-mail blev sendt automatisk. Besvar venligst ikke denne e-mail.'
  },
  sk: {
    subject: 'Vitajte v Bank credit BC - Váš účet bol úspešne vytvorený',
    greeting: 'Dobrý deň',
    title: 'Vitajte v Bank credit BC!',
    message1: 'Blahoželáme! Váš účet v Bank credit BC bol úspešne vytvorený.',
    message2: 'Teraz môžete vstúpiť do klientskej zóny a využívať všetky naše moderné bankové služby.',
    message3: 'Tu sú dôležité informácie o vašom účte:',
    accountCreated: 'Váš účet bol úspešne vytvorený',
    nextSteps: 'Ďalšie kroky',
    nextStepsDesc: 'Prihláste sa do svojho účtu a začnite využívať naše služby.',
    loginButton: 'Prihlásiť sa',
    support: 'Potrebujete pomoc?',
    supportDesc: 'Náš tím je tu pre vás. V prípade akýchkoľvek otázok nás neváhajte kontaktovať.',
    footer: 'S pozdravom,',
    footerTeam: 'Tím Bank credit BC',
    footerNote: 'Tento e-mail bol odoslaný automaticky. Prosím, neodpovedajte naň.'
  },
  sl: {
    subject: 'Dobrodošli v Bank credit BC - Vaš račun je bil uspešno ustvarjen',
    greeting: 'Pozdravljeni',
    title: 'Dobrodošli v Bank credit BC!',
    message1: 'Čestitamo! Vaš račun pri Bank credit BC je bil uspešno ustvarjen.',
    message2: 'Zdaj lahko dostopate do svojega uporabniškega računa in uporabljate vse naše sodobne bančne storitve.',
    message3: 'Tukaj je nekaj pomembnih informacij o vašem računu:',
    accountCreated: 'Vaš račun je bil uspešno ustvarjen',
    nextSteps: 'Naslednji koraki',
    nextStepsDesc: 'Prijavite se v svoj račun in začnite uporabljati naše storitve.',
    loginButton: 'Prijava',
    support: 'Potrebujete pomoč?',
    supportDesc: 'Naša ekipa vam je na voljo. Če imate kakršnakoli vprašanja, nas kontaktirajte.',
    footer: 'Lep pozdrav,',
    footerTeam: 'Ekipa Bank credit BC',
    footerNote: 'To e-poštno sporočilo je bilo poslano samodejno. Prosimo, ne odgovarjajte nanj.'
  },
  hr: {
    subject: 'Dobrodošli u Bank credit BC - Vaš račun je uspješno kreiran',
    greeting: 'Pozdrav',
    title: 'Dobrodošli u Bank credit BC!',
    message1: 'Čestitamo! Vaš Bank credit BC račun uspješno je otvoren.',
    message2: 'Sada možete pristupiti svojoj klijentskoj zoni i koristiti sve naše moderne bankarske usluge.',
    message3: 'Evo nekoliko važnih informacija o vašem računu:',
    accountCreated: 'Vaš račun je uspješno kreiran',
    nextSteps: 'Sljedeći koraci',
    nextStepsDesc: 'Prijavite se na svoj račun kako biste počeli koristiti naše usluge.',
    loginButton: 'Prijava',
    support: 'Trebate li pomoć?',
    supportDesc: 'Naš tim stoji vam na raspolaganju. Slobodno nas kontaktirajte ako imate bilo kakvih pitanja.',
    footer: 'Srdačan pozdrav,',
    footerTeam: 'Tim Bank credit BC',
    footerNote: 'Ovaj e-mail je poslan automatski. Molimo ne odgovarajte na ovu poruku.'
  },
  fi: {
    subject: 'Tervetuloa Bank credit BC:hen - Tilisi on luotu onnistuneesti',
    greeting: 'Hei',
    title: 'Tervetuloa Bank credit BC:hen!',
    message1: 'Onneksi olkoon! Bank credit BC -tilisi on nyt luotu onnistuneesti.',
    message2: 'Voit nyt kirjautua asiakasalueellesi ja hyödyntää kaikkia nykyaikaisia pankkipalveluitamme.',
    message3: 'Tässä on tärkeitä tietoja tilistäsi:',
    accountCreated: 'Tilisi on luotu onnistuneesti',
    nextSteps: 'Seuraavat vaiheet',
    nextStepsDesc: 'Kirjaudu tilillesi aloittaaksesi palveluidemme käytön.',
    loginButton: 'Kirjaudu sisään',
    support: 'Tarvitsetko apua?',
    supportDesc: 'Tiimimme auttaa sinua mielellään. Ota meihin yhteyttä, jos sinulla on kysyttävää.',
    footer: 'Ystävällisin terveisin,',
    footerTeam: 'Bank credit BC -tiimi',
    footerNote: 'Tämä sähköposti on lähetetty automaattisesti. Älä vastaa tähän viestiin.'
  },
  ro: {
    subject: 'Bine ați venit la Bank credit BC - Contul dumneavoastră a fost creat cu succes',
    greeting: 'Bună ziua',
    title: 'Bine ați venit la Bank credit BC!',
    message1: 'Felicitări! Contul dumneavoastră Bank credit BC a fost creat cu succes.',
    message2: 'Acum puteți accesa zona de client și vă puteți bucura de toate serviciile noastre bancare moderne.',
    message3: 'Iată câteva informații importante despre contul dumneavoastră:',
    accountCreated: 'Contul dumneavoastră a fost creat cu succes',
    nextSteps: 'Pașii următori',
    nextStepsDesc: 'Autentificați-vă în cont pentru a începe să utilizați serviciile noastre.',
    loginButton: 'Autentificare',
    support: 'Aveți nevoie de ajutor?',
    supportDesc: 'Echipa noastră vă stă la dispoziție. Nu ezitați să ne contactați dacă aveți întrebări.',
    footer: 'Cu stimă,',
    footerTeam: 'Echipa Bank credit BC',
    footerNote: 'Acest e-mail a fost trimis automat. Vă rugăm să nu răspundeți la acest mesaj.'
  }
};

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { name, email, language = 'es' } = req.body;

    // Validate required fields
    if (!name || !email) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        required: ['name', 'email']
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    // Get translations (default to French if language not found)
    const langKey = typeof language === 'string' ? language.toLowerCase() : 'es';
    const t = WELCOME_EMAIL_TRANSLATIONS[langKey] || WELCOME_EMAIL_TRANSLATIONS['es'];

    const fromEmail = process.env.FROM_EMAIL || 'Bank credit BC <contact@bank-credit-bc.company>';
    const adminEmail = process.env.ADMIN_ALERT_EMAIL || 'contact@bank-credit-bc.company';

    // Escape user input to prevent XSS
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);

    const clientHtml = `
      <!DOCTYPE html>
      <html lang="${langKey}">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${t.subject}</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #081233; color: #f8fafc;">
        <table role="presentation" style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 36px 16px; text-align: center;">
              <table role="presentation" style="max-width: 600px; width: 100%; margin: 0 auto; background-color: #0F1F4D; border: 1px solid #1E3A8A; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 35px rgba(0, 0, 0, 0.45);">
                <!-- Executive Navy & Orange Header with Logo -->
                <tr>
                  <td style="background: linear-gradient(135deg, #0A194E 0%, #081233 65%, #1E3A8A 100%); border-bottom: 3px solid #FF6200; padding: 34px 30px; text-align: center;">
                    <table role="presentation" style="margin: 0 auto 14px auto;">
                      <tr>
                        <td style="vertical-align: middle; padding-right: 12px;">
                          <img src="https://bank-credit-bc.company/logo.png" alt="Bank credit BC" width="46" height="46" style="display: block; width: 46px; height: 46px; border-radius: 10px;" />
                        </td>
                        <td style="vertical-align: middle; text-align: left;">
                          <span style="font-size: 22px; font-weight: 900; color: #ffffff; letter-spacing: 0.8px;">BANK CREDIT</span>
                          <span style="display: inline-block; background-color: #FF6200; color: #ffffff; font-size: 16px; font-weight: 900; padding: 3px 9px; border-radius: 6px; margin-left: 6px; vertical-align: middle;">BC</span>
                        </td>
                      </tr>
                    </table>
                    <h1 style="margin: 0; color: #FF8A3D; font-size: 22px; font-weight: 800; letter-spacing: 0.3px;">${t.title}</h1>
                  </td>
                </tr>
                
                <!-- Content -->
                <tr>
                  <td style="padding: 36px 30px; text-align: left;">
                    <p style="margin: 0 0 18px 0; color: #ffffff; font-size: 18px; font-weight: 700; line-height: 1.5;">
                      ${t.greeting} ${safeName},
                    </p>
                    
                    <p style="margin: 0 0 16px 0; color: #cbd5e1; font-size: 15px; line-height: 1.65;">
                      ${t.message1}
                    </p>
                    
                    <p style="margin: 0 0 26px 0; color: #cbd5e1; font-size: 15px; line-height: 1.65;">
                      ${t.message2}
                    </p>
                    
                    <!-- Account Created Box -->
                    <div style="background-color: rgba(255, 98, 0, 0.12); border: 1px solid rgba(255, 98, 0, 0.45); border-left: 4px solid #FF6200; padding: 18px 20px; border-radius: 10px; margin: 26px 0;">
                      <p style="margin: 0; color: #FFEDD5; font-size: 15px; font-weight: 700;">
                        ✓ ${t.accountCreated}
                      </p>
                    </div>
                    
                    <!-- Next Steps -->
                    <div style="margin: 28px 0;">
                      <h2 style="margin: 0 0 12px 0; color: #ffffff; font-size: 18px; font-weight: 700;">
                        ${t.nextSteps}
                      </h2>
                      <p style="margin: 0 0 22px 0; color: #cbd5e1; font-size: 15px; line-height: 1.6;">
                        ${t.nextStepsDesc}
                      </p>
                      <a href="https://bank-credit-bc.company" style="display: inline-block; background: linear-gradient(135deg, #FF6200 0%, #EA580C 100%); color: #ffffff; text-decoration: none; padding: 14px 30px; border-radius: 10px; font-weight: 700; font-size: 15px; box-shadow: 0 6px 18px rgba(255, 98, 0, 0.35);">
                        ${t.loginButton} →
                      </a>
                    </div>
                    
                    <!-- Support Section -->
                    <div style="background-color: #081233; border: 1px solid #1E3A8A; padding: 20px; border-radius: 12px; margin: 28px 0;">
                      <h3 style="margin: 0 0 8px 0; color: #FF8A3D; font-size: 16px; font-weight: 700;">
                        ${t.support}
                      </h3>
                      <p style="margin: 0; color: #cbd5e1; font-size: 14px; line-height: 1.6;">
                        ${t.supportDesc}
                      </p>
                    </div>
                    
                    <p style="margin: 26px 0 0 0; color: #94a3b8; font-size: 14px; line-height: 1.6;">
                      ${t.footer}<br>
                      <strong style="color: #ffffff;">${t.footerTeam}</strong>
                    </p>
                  </td>
                </tr>
                
                <!-- Footer -->
                <tr>
                  <td style="background-color: #081233; padding: 22px 30px; text-align: center; border-top: 1px solid #1E3A8A;">
                    <p style="margin: 0 0 6px 0; color: #64748b; font-size: 11px; line-height: 1.5;">
                      ${t.footerNote}
                    </p>
                    <p style="margin: 0 0 6px 0; color: #64748b; font-size: 11px;">
                      Bank credit BC S.A. • 12 Place Vendôme, 75001 Paris, France
                    </p>
                    <p style="margin: 0; color: #94a3b8; font-size: 12px;">
                      © ${new Date().getFullYear()} Bank credit BC • <a href="https://bank-credit-bc.company" style="color: #FF6200; text-decoration: none;">bank-credit-bc.company</a>
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    // 1. Send welcome email to user
    const userSend = await sendEmail({
      from: fromEmail,
      to: email,
      subject: t.subject,
      html: clientHtml,
      text: `${t.greeting} ${safeName},\n\n${t.message1}\n\n${t.message2}\n\n${t.footer}\n${t.footerTeam}`
    });

    // 2. Alert admin of new user registration (Zoho sender: "Nouvel Utilisateur")
    try {
      await sendEmail({
        from: 'Nouvel Utilisateur <inscription@bank-credit-bc.company>',
        to: adminEmail,
        subject: `👤 [NOUVELLE INSCRIPTION] ${safeName} (${safeEmail})`,
        html: `
          <div style="font-family: sans-serif; background-color: #081233; color: #f8fafc; padding: 25px; border-radius: 12px;">
            <h2 style="color: #FF8A3D; margin-top: 0;">👤 Nouvelle Inscription Client</h2>
            <p>Un nouvel utilisateur vient de créer un compte sur Bank credit BC :</p>
            <ul>
              <li><strong>Nom :</strong> ${safeName}</li>
              <li><strong>Email :</strong> <a href="mailto:${safeEmail}" style="color: #38bdf8;">${safeEmail}</a></li>
              <li><strong>Langue choisie :</strong> ${langKey.toUpperCase()}</li>
              <li><strong>Date :</strong> ${new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}</li>
            </ul>
          </div>
        `,
        text: `Nouvelle inscription sur Bank credit BC:\nNom: ${safeName}\nEmail: ${safeEmail}\nLangue: ${langKey}`
      });
    } catch (adminErr: any) {
      console.warn('⚠️ Admin notification for new registration skipped:', adminErr.message);
    }

    return res.status(200).json({ 
      success: true,
      messageId: userSend.messageId,
      message: 'Welcome email sent successfully'
    });

  } catch (error: any) {
    console.error('Error sending welcome email:', {
      code: error.code,
      command: error.command,
      response: error.response,
      responseCode: error.responseCode,
      message: error.message,
      stack: error.stack
    });
    
    // Don't fail registration if email sending fails
    // Just log the error and return success
    return res.status(200).json({ 
      success: false,
      error: 'Failed to send welcome email',
      details: error.message,
      note: 'Account creation succeeded, but welcome email could not be sent'
    });
  }
}

