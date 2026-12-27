import React from 'react';
import { useTranslation } from 'react-i18next';

const copy = {
  hi: {
    title: 'गोपनीयता सूचना',
    intro: 'महामना मालवीय मिशन, बिहार इकाई की वेबसाइट पर आपकी जानकारी का उपयोग कैसे होता है, यह सूचना बताती है।',
    sections: [
      ['हम कौन-सी जानकारी लेते हैं', 'जब आप Google से लॉग इन करते हैं, तो हमें Google से आपका सत्यापित ईमेल पता, नाम और खाते की विशिष्ट पहचान मिलती है। वेबसाइट के फ़ॉर्म में आप जो जानकारी स्वयं भरते हैं, वह भी हमें मिलती है।'],
      ['जानकारी का उपयोग', 'लॉगिन की जानकारी का उपयोग आपका वेबसाइट खाता बनाने और पहचानने के लिए किया जाता है। फ़ॉर्म में दी गई जानकारी का उपयोग आपके अनुरोध का उत्तर देने या संबंधित रिकॉर्ड रखने के लिए किया जाता है।'],
      ['Google खाते की अनुमति', 'Google लॉगिन केवल आपकी मूल पहचान की पुष्टि करता है। यह वेबसाइट आपके Gmail संदेशों, Google Drive फ़ाइलों या अन्य Google सेवाओं तक पहुँच नहीं माँगती।'],
      ['सेवाएँ और सुरक्षा', 'Google लॉगिन के लिए Google की सेवा, वेबसाइट चलाने के लिए होस्टिंग सेवाएँ और खाते का रिकॉर्ड रखने के लिए डेटाबेस सेवा उपयोग में आती है। जानकारी की सुरक्षा के उपाय किए जाते हैं, लेकिन किसी भी इंटरनेट सेवा में पूर्ण सुरक्षा की गारंटी नहीं दी जा सकती।'],
      ['आपके विकल्प', 'अपने खाते से संबंधित जानकारी देखने, सुधारने या हटाने के अनुरोध के लिए mmmbiharunit@gmail.com पर लिखें।']
    ],
    contact: 'संपर्क: mmmbiharunit@gmail.com'
  },
  en: {
    title: 'Privacy Notice',
    intro: 'This notice explains how the Mahamana Malaviya Mission Bihar Unit website uses information you provide.',
    sections: [
      ['Information we receive', 'When you sign in with Google, we receive your verified email address, name and unique Google account identifier. We also receive information you choose to submit through website forms.'],
      ['How we use it', 'We use sign-in information to create and identify your website account. We use form submissions to respond to your request or maintain the relevant record.'],
      ['Google account access', 'Google sign-in confirms your basic identity. This website does not request access to your Gmail messages, Google Drive files or other Google services.'],
      ['Services and security', 'We use Google for sign-in, hosting services to run the website and a database service for account records. We take measures to protect information, but no internet service can guarantee complete security.'],
      ['Your choices', 'To request access to, correction of or deletion of information associated with your account, email mmmbiharunit@gmail.com.']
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

