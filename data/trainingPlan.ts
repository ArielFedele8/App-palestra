// data/trainingPlan.ts

export type Exercise = {
  id: string;
  name: string;
  sets: number;
  minReps: number; // minimo del range (es. 6)
  maxReps: number; // massimo del range (es. 8)
  technique?: string; // es. 'drop set', 'rest pause'
};

export type WorkoutDay = {
  id: string;
  name: string;      // es. "Giorno 1 – Petto / Spalle / Tricipiti"
  description?: string;
  exercises: Exercise[];
};

// Una scheda finta con 2 giorni di allenamento base
// Ho messo range tipici: 6–8, 8–10, 10–12
export const MOCK_WORKOUT_DAYS: WorkoutDay[] = [
  {
    id: 'day1',
    name: 'Giorno 1 – Petto / Spalle / Tricipiti',
    description: 'Focus parte superiore, spinta',
    exercises: [
      { id: 'ex1', name: 'Panca piana', sets: 4, minReps: 6, maxReps: 8 },
      { id: 'ex2', name: 'Spinte manubri', sets: 3, minReps: 8, maxReps: 10 },
      {
        id: 'ex3',
        name: 'Alzate laterali',
        sets: 3,
        minReps: 10,
        maxReps: 12,
        technique: 'drop set',
      },
    ],
  },
  {
    id: 'day2',
    name: 'Giorno 2 – Dorso / Bicipiti / Gambe',
    description: 'Tirata + gambe',
    exercises: [
      { id: 'ex4', name: 'Lat machine', sets: 4, minReps: 8, maxReps: 10 },
      { id: 'ex5', name: 'Curl bilanciere', sets: 3, minReps: 6, maxReps: 8 },
      { id: 'ex6', name: 'Leg press', sets: 4, minReps: 10, maxReps: 12 },
    ],
  },
];

// Riferimento a un giorno nella settimana
export type WeekDayRef = {
  dayId: string; // deve corrispondere a WorkoutDay.id (day1, day2, ecc.)
  notes?: string; // es. "rest pause primo giorno", "drop set"
};

export type ProgramWeek = {
  weekNumber: number;
  isDeload?: boolean; // se true, settimana di scarico
  days: WeekDayRef[];
};

export type TrainingProgram = {
  id: string;
  name: string;
  goal: string;
  durationWeeks: number;
  deloadEvery?: number; // es. ogni 5 settimane scarico
  weeks: ProgramWeek[];
};

// Programma finto ispirato al tuo esempio
export const MOCK_PROGRAM: TrainingProgram = {
  id: 'program1',
  name: 'Programma 10 settimane',
  goal: 'Ricomposizione corporea',
  durationWeeks: 10,
  deloadEvery: 5,
  weeks: [
    {
      weekNumber: 1,
      days: [
        { dayId: 'day1', notes: 'Esercizio x in rest pause primo giorno' },
        { dayId: 'day2' },
      ],
    },
    {
      weekNumber: 2,
      days: [
        { dayId: 'day1' },
        { dayId: 'day2', notes: 'Esercizio y in drop set primo giorno' },
      ],
    },
    {
      weekNumber: 3,
      days: [
        { dayId: 'day1', notes: 'Esercizio x in rest pause primo giorno' },
        { dayId: 'day2' },
      ],
    },
    {
      weekNumber: 4,
      days: [
        { dayId: 'day1' },
        { dayId: 'day2', notes: 'Esercizio y in drop set primo giorno' },
      ],
    },
    {
      weekNumber: 5,
      isDeload: true,
      days: [
        {
          dayId: 'day1',
          notes: 'Scarico: riduzione del 20% del peso, 3×10',
        },
        {
          dayId: 'day2',
          notes: 'Scarico gambe + tirata leggera',
        },
      ],
    },
    // Per semplicità ripetiamo pattern nelle settimane 6–10
    {
      weekNumber: 6,
      days: [
        { dayId: 'day1', notes: 'Esercizio x in rest pause primo giorno' },
        { dayId: 'day2' },
      ],
    },
    {
      weekNumber: 7,
      days: [
        { dayId: 'day1' },
        { dayId: 'day2', notes: 'Esercizio y in drop set primo giorno' },
      ],
    },
    {
      weekNumber: 8,
      days: [
        { dayId: 'day1', notes: 'Esercizio x in rest pause primo giorno' },
        { dayId: 'day2' },
      ],
    },
    {
      weekNumber: 9,
      days: [
        { dayId: 'day1' },
        { dayId: 'day2', notes: 'Esercizio y in drop set primo giorno' },
      ],
    },
    {
      weekNumber: 10,
      isDeload: true,
      days: [
        {
          dayId: 'day1',
          notes: 'Scarico finale: volume ridotto, 3×10 leggero',
        },
        {
          dayId: 'day2',
          notes: 'Scarico gambe + tirata easy',
        },
      ],
    },
  ],
};
