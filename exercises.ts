import { Exercise } from '../types';

export const initialExercises: Exercise[] = [
  {
    id: '1',
    title: 'Alongamento de Pescoço',
    description: 'Exercício simples para aliviar a tensão na região cervical.',
    duration: '5 min',
    level: 'Iniciante',
    category: 'alongar',
    thumbnail: 'https://picsum.photos/seed/neck/400/250',
    benefits: ['Alívio de tensão', 'Melhora da postura', 'Redução de dores de cabeça'],
    instructions: [
      'Sente-se com as costas eretas.',
      'Incline a cabeça para o lado direito, levando a orelha em direção ao ombro.',
      'Mantenha por 30 segundos.',
      'Repita para o lado esquerdo.'
    ],
    precautions: ['Não force o movimento', 'Mantenha os ombros relaxados']
  },
  {
    id: '2',
    title: 'Mobilidade de Quadril',
    description: 'Melhora a amplitude de movimento e reduz dores lombares.',
    duration: '10 min',
    level: 'Iniciante',
    category: 'mobilidade',
    thumbnail: 'https://picsum.photos/seed/hip/400/250',
    benefits: ['Melhora da marcha', 'Redução de dor lombar', 'Maior flexibilidade'],
    instructions: [
      'Deite-se de costas.',
      'Traga um joelho em direção ao peito.',
      'Segure por 20 segundos.',
      'Repita com a outra perna.'
    ],
    precautions: ['Evite se sentir dor aguda', 'Mantenha a respiração fluida']
  },
  {
    id: '3',
    title: 'Caminhada Estacionária',
    description: 'Exercício aeróbico leve para fazer em casa.',
    duration: '15 min',
    level: 'Iniciante',
    category: 'se mexer',
    thumbnail: 'https://picsum.photos/seed/walk/400/250',
    benefits: ['Melhora cardiovascular', 'Queima de calorias', 'Aumento de energia'],
    instructions: [
      'Fique em pé com os pés afastados.',
      'Simule uma caminhada sem sair do lugar.',
      'Eleve os joelhos moderadamente.',
      'Mantenha um ritmo constante.'
    ],
    precautions: ['Use calçados adequados', 'Mantenha a postura ereta']
  },
  {
    id: '4',
    title: 'Fortalecimento de Panturrilha',
    description: 'Essencial para a circulação e equilíbrio em idosos.',
    duration: '8 min',
    level: 'Iniciante',
    category: 'para idosos',
    thumbnail: 'https://picsum.photos/seed/calf/400/250',
    benefits: ['Melhora do equilíbrio', 'Auxílio no retorno venoso', 'Prevenção de quedas'],
    instructions: [
      'Apoie as mãos em uma cadeira estável.',
      'Fique na ponta dos pés.',
      'Desça lentamente.',
      'Repita 10 a 15 vezes.'
    ],
    precautions: ['Mantenha o apoio constante', 'Não faça movimentos bruscos']
  },
  {
    id: '5',
    title: 'Exercício Circulatório de Pés',
    description: 'Ajuda a reduzir inchaço e melhorar o fluxo sanguíneo.',
    duration: '5 min',
    level: 'Iniciante',
    category: 'para circulação',
    thumbnail: 'https://picsum.photos/seed/feet/400/250',
    benefits: ['Redução de edema', 'Prevenção de varizes', 'Alívio de peso nas pernas'],
    instructions: [
      'Sentado ou deitado, estique as pernas.',
      'Faça movimentos circulares com os tornozelos.',
      'Aponte os dedos para cima e depois para baixo.',
      'Repita por 2 minutos em cada pé.'
    ],
    precautions: ['Pode ser feito várias vezes ao dia']
  },
  {
    id: '6',
    title: 'Respiração Diafragmática',
    description: 'Ajuda no controle da pressão arterial e redução do estresse.',
    duration: '10 min',
    level: 'Iniciante',
    category: 'para pressão',
    thumbnail: 'https://picsum.photos/seed/breath/400/250',
    benefits: ['Redução da pressão arterial', 'Controle da ansiedade', 'Melhor oxigenação'],
    instructions: [
      'Sente-se confortavelmente.',
      'Coloque uma mão no peito e outra no abdômen.',
      'Inspire pelo nariz fazendo a mão do abdômen subir.',
      'Expire lentamente pela boca.'
    ],
    precautions: ['Não prenda a respiração', 'Faça em ambiente calmo']
  },
  {
    id: '7',
    title: 'Agachamento na Cadeira',
    description: 'Fortalecimento seguro para diabéticos melhorarem a captação de glicose.',
    duration: '12 min',
    level: 'Iniciante',
    category: 'para diabetes',
    thumbnail: 'https://picsum.photos/seed/squat/400/250',
    benefits: ['Controle glicêmico', 'Fortalecimento muscular', 'Melhora da sensibilidade à insulina'],
    instructions: [
      'Fique em frente a uma cadeira.',
      'Simule o ato de sentar, mas toque apenas levemente no assento.',
      'Levante-se usando a força das pernas.',
      'Mantenha os braços esticados à frente para equilíbrio.'
    ],
    precautions: ['Mantenha os pés bem apoiados', 'Não deixe os joelhos passarem da ponta dos pés']
  }
];
