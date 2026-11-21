import { daysFromNowAt } from "@/lib/dates";
import type { Conversation } from "@/types";

/**
 * SAMPLE conversations. Translations are pre-authored sample translations —
 * no live translation service is connected.
 */
export const demoConversations: Conversation[] = [
  {
    id: "c-pool-potatoes",
    participantIds: ["u-claire", "u-coop-rift", "u-kiprop", "u-mwangi", "u-wanjiku"],
    context: { type: "pool", id: "p-potatoes-500" },
    unread: { "u-wanjiku": 2, "u-claire": 1 },
    messages: [
      {
        id: "m1",
        senderId: "u-claire",
        sentAt: daysFromNowAt(-2, 8, 12),
        text: {
          original: "fr",
          text: {
            fr: "Bonjour à tous. J'ai besoin de 500 kg de pommes de terre pour la semaine prochaine.",
            en: "Hello everyone. I need 500 kg of potatoes for next week.",
            sw: "Habari zenu nyote. Ninahitaji kilo 500 za viazi kwa wiki ijayo.",
            es: "Hola a todos. Necesito 500 kg de papas para la próxima semana.",
            ar: "مرحبًا بالجميع. أحتاج 500 كغ من البطاطس للأسبوع القادم.",
          },
        },
      },
      {
        id: "m2",
        senderId: "u-coop-rift",
        sentAt: daysFromNowAt(-2, 9, 3),
        text: {
          original: "sw",
          text: {
            sw: "Karibu Claire. Tumekusanya kilo 450 kutoka kwa wakulima wanne. Tunatafuta kilo 50 zaidi.",
            en: "Welcome Claire. We have gathered 450 kg from four farmers. We are looking for 50 kg more.",
            fr: "Bienvenue Claire. Nous avons réuni 450 kg auprès de quatre agriculteurs. Il nous manque 50 kg.",
            es: "Bienvenida Claire. Hemos reunido 450 kg de cuatro agricultores. Buscamos 50 kg más.",
            ar: "أهلًا كلير. جمعنا 450 كغ من أربعة مزارعين. نبحث عن 50 كغ إضافية.",
          },
        },
      },
      {
        id: "m3",
        senderId: "u-kiprop",
        sentAt: daysFromNowAt(-1, 17, 40),
        text: {
          original: "sw",
          text: {
            sw: "Naweza kupeleka viazi kesho asubuhi.",
            en: "I can deliver the potatoes tomorrow morning.",
            fr: "Je peux livrer les pommes de terre demain matin.",
            es: "Puedo entregar las papas mañana por la mañana.",
            ar: "يمكنني توصيل البطاطس صباح الغد.",
          },
        },
      },
      {
        id: "m4",
        senderId: "u-claire",
        sentAt: daysFromNowAt(-1, 18, 2),
        text: {
          original: "fr",
          text: {
            fr: "Parfait, merci. Quelle est la qualité des pommes de terre ?",
            en: "Perfect, thank you. What is the quality of the potatoes?",
            sw: "Vizuri, asante. Ubora wa viazi ukoje?",
            es: "Perfecto, gracias. ¿Cuál es la calidad de las papas?",
            ar: "ممتاز، شكرًا. ما جودة البطاطس؟",
          },
        },
      },
      {
        id: "m5",
        senderId: "u-mwangi",
        sentAt: daysFromNowAt(-1, 18, 30),
        text: {
          original: "sw",
          text: {
            sw: "Daraja A, kwenye magunia ya kilo 50.",
            en: "Grade A, in 50 kg sacks.",
            fr: "Catégorie A, en sacs de 50 kg.",
            es: "Grado A, en sacos de 50 kg.",
            ar: "الدرجة A، في أكياس 50 كغ.",
          },
        },
      },
      {
        id: "m6",
        senderId: "u-coop-rift",
        sentAt: daysFromNowAt(0, 6, 45),
        text: {
          original: "sw",
          text: {
            sw: "Wanjiku, una viazi? Tunahitaji kilo 50 kukamilisha oda hii.",
            en: "Wanjiku, do you have potatoes? We need 50 kg to complete this order.",
            fr: "Wanjiku, as-tu des pommes de terre ? Il nous faut 50 kg pour compléter cette commande.",
            es: "Wanjiku, ¿tienes papas? Necesitamos 50 kg para completar este pedido.",
            ar: "وانجيكو، هل لديك بطاطس؟ نحتاج 50 كغ لإكمال هذا الطلب.",
          },
        },
      },
    ],
  },
  {
    id: "c-avocado",
    participantIds: ["u-claire", "u-wanjiku"],
    context: { type: "trade", id: "t-avocado" },
    unread: { "u-claire": 1 },
    messages: [
      {
        id: "m1",
        senderId: "u-wanjiku",
        sentAt: daysFromNowAt(-1, 10, 35),
        text: {
          original: "sw",
          text: {
            sw: "Parachichi zimefika jikoni kwako. Tafadhali thibitisha ukipata nafasi.",
            en: "The avocados have arrived at your kitchen. Please confirm when you have a moment.",
            fr: "Les avocats sont arrivés à votre cuisine. Merci de confirmer dès que possible.",
            es: "Los aguacates llegaron a tu cocina. Por favor confirma cuando puedas.",
            ar: "وصل الأفوكادو إلى مطبخك. يرجى التأكيد عندما يتسنى لك.",
          },
        },
      },
      {
        id: "m2",
        senderId: "u-claire",
        sentAt: daysFromNowAt(-1, 12, 10),
        text: {
          original: "fr",
          text: {
            fr: "Merci Wanjiku ! Je vérifie le poids cet après-midi.",
            en: "Thank you Wanjiku! I'll check the weight this afternoon.",
            sw: "Asante Wanjiku! Nitakagua uzito mchana huu.",
            es: "¡Gracias Wanjiku! Reviso el peso esta tarde.",
            ar: "شكرًا وانجيكو! سأتحقق من الوزن بعد الظهر.",
          },
        },
      },
    ],
  },
  {
    id: "c-cabbage",
    participantIds: ["u-hassan", "u-wanjiku"],
    context: { type: "trade", id: "t-cabbage" },
    unread: { "u-wanjiku": 1 },
    messages: [
      {
        id: "m1",
        senderId: "u-hassan",
        sentAt: daysFromNowAt(0, 6, 16),
        text: {
          original: "ar",
          text: {
            ar: "مرحبًا، أرغب في شراء 300 كغ من الملفوف عند الحصاد. هل السعر 24 شلن للكيلو مناسب؟",
            en: "Hello, I would like to buy 300 kg of cabbage at harvest. Is 24 shillings per kg acceptable?",
            sw: "Habari, ningependa kununua kilo 300 za kabichi wakati wa mavuno. Je, shilingi 24 kwa kilo inakubalika?",
            fr: "Bonjour, je souhaite acheter 300 kg de chou à la récolte. 24 shillings le kilo vous convient-il ?",
            es: "Hola, quisiera comprar 300 kg de repollo en la cosecha. ¿Le parecen bien 24 chelines por kg?",
          },
        },
      },
    ],
  },
  {
    id: "c-beans",
    participantIds: ["u-claire", "u-achieng"],
    context: { type: "trade", id: "t-beans" },
    unread: {},
    messages: [
      {
        id: "m1",
        senderId: "u-achieng",
        sentAt: daysFromNowAt(-1, 14, 2),
        text: {
          original: "en",
          text: {
            en: "I've accepted your proposal for 150 kg of rosecoco beans at 118 KES/kg.",
            sw: "Nimekubali pendekezo lako la kilo 150 za maharagwe ya rosecoco kwa KES 118 kwa kilo.",
            fr: "J'ai accepté votre proposition de 150 kg de haricots rosecoco à 118 KES/kg.",
            es: "He aceptado tu propuesta de 150 kg de frijoles rosecoco a 118 KES/kg.",
            ar: "قبلت عرضك لـ 150 كغ من فاصوليا روزكوكو بسعر 118 شلن/كغ.",
          },
        },
      },
    ],
  },
];
