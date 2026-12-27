import React from 'react';
import { useTranslation } from 'react-i18next';

const copy = {
  hi: {
    title: 'गोपनीयता सूचना',
    intro: 'महामना मालवीय मिशन, बिहार इकाई की वेबसाइट खुली है। सामग्री पढ़ने या देखने के लिए लॉगिन आवश्यक नहीं है। नीचे बताया गया है कि आपकी जानकारी कब और कैसे रखी जाती है।',
    sections: [
      ['विज़िट के आँकड़े', 'केवल आपकी अनुमति देने के बाद हम इस ब्राउज़र को एक अनियमित पहचान संख्या देते हैं। इसके साथ उपकरण की श्रेणी (मोबाइल, टैबलेट या कंप्यूटर), पहली और अंतिम विज़िट का समय तथा विज़िट की संख्या रखी जाती है। हम इन आँकड़ों में आपका नाम, ईमेल या पूरा IP पता नहीं जोड़ते, जब तक आप प्रचार की अलग अनुमति देकर अपने खाते से लॉगिन नहीं करते।'],
      ['लॉगिन और फ़ॉर्म', 'लॉगिन वैकल्पिक है। Google से लॉगिन करने पर आपका सत्यापित ईमेल, नाम और Google खाते की विशिष्ट पहचान मिलती है। ईमेल-पासवर्ड से पंजीकरण करने पर आपके दिए हुए नाम और ईमेल को खाता बनाने के लिए रखा जाता है। वेबसाइट के फ़ॉर्म में दी गई जानकारी आपके अनुरोध के लिए उपयोग की जाती है। आँकड़ों की अनुमति होने पर लॉगिन का तरीका ब्राउज़र रिकॉर्ड में भी दर्ज हो सकता है।'],
      ['भविष्य का प्रचार', 'मिशन से जुड़े उत्पादों के भविष्य के प्रचार के लिए खाते की जानकारी उपयोग करने की अनुमति अलग चेकबॉक्स से ली जाती है; यह पहले से चुना नहीं रहता। अनुमति देने और Google से सत्यापित ईमेल द्वारा लॉगिन करने पर ही ईमेल ब्राउज़र रिकॉर्ड से जुड़ सकता है। अभी इस जानकारी को किसी विज्ञापन मंच पर अपलोड नहीं किया जाता। विज्ञापन के लिए जानकारी साझा करने से पहले इस सूचना को अद्यतन किया जाएगा और आवश्यक अतिरिक्त अनुमति ली जाएगी।'],
      ['Google खाते की अनुमति', 'Google लॉगिन केवल आपकी मूल पहचान की पुष्टि करता है। यह वेबसाइट आपके Gmail संदेशों, Google Drive फ़ाइलों या अन्य Google सेवाओं तक पहुँच नहीं माँगती।'],
      ['सेवाएँ और सुरक्षा', 'Google लॉगिन के लिए Google, वेबसाइट चलाने के लिए Vercel और Render तथा रिकॉर्ड रखने के लिए Supabase का उपयोग होता है। व्यक्तिगत रिकॉर्ड केवल अधिकृत व्यवस्थापक को दिखते हैं। किसी भी इंटरनेट सेवा में पूर्ण सुरक्षा की गारंटी नहीं दी जा सकती।'],
      ['आपके विकल्प', 'पृष्ठ के नीचे “गोपनीयता सेटिंग” से अनुमति बदल सकते हैं। आँकड़ों की अनुमति वापस लेने पर इस ब्राउज़र का संबंधित रिकॉर्ड हटाने का अनुरोध भेजा जाता है। खाते की जानकारी देखने, सुधारने या हटाने के लिए mmmbiharunit@gmail.com पर लिखें।']
    ],
    contact: 'संपर्क: mmmbiharunit@gmail.com'
  },
  en: {
    title: 'Privacy Notice',
    intro: 'The Mahamana Malaviya Mission Bihar Unit website is open to everyone. You do not need to sign in to read or view content. This notice explains when information is recorded.',
    sections: [
      ['Visit statistics', 'Only after you allow statistics, we assign this browser a random ID and record its device category (mobile, tablet or computer), first and last visit times and visit count. We do not add your name, email or full IP address to this record unless you separately agree to promotions and sign in.'],
      ['Sign-in and forms', 'Signing in is optional. Google sign-in gives us your verified email, name and unique Google account identifier. Email and password registration records the name and email you provide. We use form submissions to respond to your request. If you allow visit statistics, your sign-in method may also be recorded against this browser.'],
      ['Future promotions', 'Using account information for future promotions of mission related products requires a separate checkbox that is off by default. Your email may be linked to the browser record only if you agree and sign in with an email verified by Google. We do not currently upload this information to any advertising platform. We will update this notice and obtain any further permission required before sharing it for advertising.'],
      ['Google account access', 'Google sign-in confirms your basic identity. This website does not request access to your Gmail messages, Google Drive files or other Google services.'],
      ['Services and security', 'We use Google for sign-in, Vercel and Render to run the website, and Supabase to store records. Individual records are available only to authorized administrators. No internet service can guarantee complete security.'],
      ['Your choices', 'Use “Privacy settings” in the footer to change your choice. Withdrawing statistics permission sends a request to remove this browser record. To request access to, correction of or deletion of account information, email mmmbiharunit@gmail.com.']
    ],
    contact: 'Contact: mmmbiharunit@gmail.com'
  }
};

export default function Privacy() {
  const { i18n } = useTranslation();
  const content = copy[i18n.language?.startsWith('hi') ? 'hi' : 'en'];
  return (
    <article className="min-h-screen bg-white px-4 pt-32 pb-20 text-[#111111]">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl md:text-4xl font-bold mb-5">{content.title}</h1>
        <p className="text-lg leading-8 mb-10">{content.intro}</p>
        {content.sections.map(([heading, body]) => (
          <section className="mb-8" key={heading}>
            <h2 className="text-xl font-semibold mb-3">{heading}</h2>
            <p className="text-gray-700 leading-8">{body}</p>
          </section>
        ))}
        <a className="text-[#8a6500] font-semibold underline" href="mailto:mmmbiharunit@gmail.com">{content.contact}</a>
      </div>
    </article>
  );
}
