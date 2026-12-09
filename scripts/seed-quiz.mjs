import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const root = process.cwd();

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;

  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (!match || process.env[match[1]]) continue;
    process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
  }
}

loadEnvFile(path.join(root, ".env.local"));

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Add SUPABASE_SERVICE_ROLE_KEY to .env.local for seeding.",
  );
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function mcq(subtopic, question, options, correct, difficulty, explanation) {
  return {
    subtopic,
    question,
    options: {
      A: options[0],
      B: options[1],
      C: options[2],
      D: options[3],
    },
    correct,
    difficulty,
    explanation,
  };
}

function topicFromSource(source) {
  return {
    subject: source.subject,
    title: source.topic,
    description: source.description,
    questions: source.questions.map((question) => ({
      subtopic: question.subtopic,
      question: question.question,
      options: ["A", "B", "C", "D"].reduce((result, label) => {
        result[label] = question.options[label];
        return result;
      }, {}),
      correct: question.correct,
      difficulty: question.difficulty,
      explanation: question.explanation,
    })),
  };
}

const codingSource = JSON.parse(
  fs.readFileSync(
    path.join(root, "docs/json_sampel_data)for_quiz.json"),
    "utf8",
  ),
);

const codingTopic = topicFromSource(codingSource);
const additionalTopics = [
  "quiz_english_grammar_essentials.json",
  "quiz_personal_finance_basics.json",
  "quiz_microeconomics_basics.json",
].map((filename) => {
  const source = JSON.parse(
    fs.readFileSync(path.join(root, "scripts", "quiz-data", filename), "utf8"),
  );
  return topicFromSource(source);
});

const mathsTopic = {
  subject: "Maths",
  title: "Mathematics Foundations",
  description: "Arithmetic, fractions, algebra, geometry, ratios, statistics and number properties.",
  questions: [
    mcq("Arithmetic", "What is 18 + 27?", ["35", "45", "46", "44"], "B", "easy", "18 plus 27 equals 45."),
    mcq("Arithmetic", "What is 15 - 28?", ["-13", "-43", "13", "43"], "A", "easy", "Subtracting 28 from 15 gives -13."),
    mcq("Arithmetic", "What is 12 × 12?", ["124", "144", "134", "154"], "B", "easy", "12 multiplied by 12 is 144."),
    mcq("Arithmetic", "What is 144 divided by 12?", ["11", "12", "13", "14"], "B", "easy", "12 × 12 = 144."),
    mcq("Arithmetic", "What is 7 + 3 × 4?", ["40", "19", "28", "31"], "B", "medium", "Multiplication is performed before addition: 3 × 4 = 12, then 7 + 12 = 19."),
    mcq("Fractions", "Which fraction is equivalent to 1/2?", ["2/3", "3/6", "4/6", "2/5"], "B", "easy", "3/6 simplifies to 1/2."),
    mcq("Fractions", "What is 1/4 + 1/4?", ["1/8", "1/2", "2/8", "1/4"], "B", "easy", "The fractions have the same denominator, so 1/4 + 1/4 = 2/4 = 1/2."),
    mcq("Fractions", "Which fraction is greater: 3/4 or 2/3?", ["3/4", "2/3", "They are equal", "Cannot be determined"], "A", "medium", "3/4 = 0.75 and 2/3 ≈ 0.667."),
    mcq("Fractions", "What is 3/5 × 10?", ["6", "30", "3/50", "50/3"], "A", "medium", "10 × 3 = 30, then 30/5 = 6."),
    mcq("Fractions", "What is 1/2 divided by 1/4?", ["1/8", "1/2", "2", "4"], "C", "medium", "Dividing by 1/4 means multiplying by 4/1, giving 2."),
    mcq("Algebra", "Solve x + 7 = 12.", ["5", "19", "-5", "84"], "A", "easy", "Subtract 7 from both sides: x = 5."),
    mcq("Algebra", "Solve 3x = 21.", ["7", "18", "63", "24"], "A", "easy", "Divide both sides by 3 to get x = 7."),
    mcq("Algebra", "Solve 2x - 4 = 10.", ["3", "7", "8", "12"], "B", "medium", "Add 4, then divide by 2: x = 7."),
    mcq("Algebra", "If y = 2x + 1 and x = 4, what is y?", ["9", "7", "6", "8"], "A", "easy", "2 × 4 + 1 = 9."),
    mcq("Algebra", "What is the coefficient of x in 5x - 3?", ["-3", "3", "5", "x"], "C", "easy", "The coefficient of x is 5."),
    mcq("Geometry", "What is the area of a rectangle 6 cm by 4 cm?", ["10 cm²", "20 cm²", "24 cm²", "26 cm²"], "C", "easy", "Area equals length × width: 6 × 4 = 24 cm²."),
    mcq("Geometry", "What is the perimeter of a square with side 5 cm?", ["10 cm", "20 cm", "25 cm", "15 cm"], "B", "easy", "Perimeter is 4 × side length: 4 × 5 = 20 cm."),
    mcq("Geometry", "How many degrees are in a triangle?", ["90", "180", "270", "360"], "B", "easy", "The interior angles of a triangle sum to 180 degrees."),
    mcq("Geometry", "What is the area of a triangle with base 10 and height 6?", ["16", "30", "60", "36"], "B", "medium", "Area = 1/2 × base × height = 30."),
    mcq("Geometry", "What is the radius of a circle with diameter 14?", ["28", "14", "7", "3.5"], "C", "easy", "Radius is half of diameter."),
    mcq("Ratios & Percentages", "What is 25% of 80?", ["20", "25", "40", "55"], "A", "easy", "25% equals one quarter, and one quarter of 80 is 20."),
    mcq("Ratios & Percentages", "What is 3/5 as a percentage?", ["35%", "60%", "50%", "75%"], "B", "medium", "3 divided by 5 is 0.6, which is 60%."),
    mcq("Ratios & Percentages", "A price of 200 increases by 10%. What is the new price?", ["210", "220", "230", "240"], "B", "medium", "10% of 200 is 20, so the new price is 220."),
    mcq("Ratios & Percentages", "Which ratio is equivalent to 2:3?", ["4:5", "6:9", "8:10", "3:2"], "B", "easy", "Multiplying both parts of 2:3 by 3 gives 6:9."),
    mcq("Ratios & Percentages", "If 4 pens cost 120, what is the cost of 1 pen?", ["20", "30", "40", "60"], "B", "easy", "120 divided by 4 equals 30."),
    mcq("Statistics", "What is the mean of 2, 4, 6?", ["4", "6", "5", "3"], "A", "easy", "The mean is (2 + 4 + 6) / 3 = 4."),
    mcq("Statistics", "What is the median of 3, 1, 5, 2, 4?", ["2", "3", "4", "5"], "B", "easy", "The ordered values are 1, 2, 3, 4, 5, so the median is 3."),
    mcq("Statistics", "What is the mode of 2, 3, 3, 5, 7?", ["2", "3", "5", "7"], "B", "easy", "Mode is the most frequent value; 3 occurs twice."),
    mcq("Statistics", "What is the range of 8, 11, 5, 9?", ["3", "6", "11", "6"], "D", "medium", "Range is largest minus smallest: 11 - 5 = 6."),
    mcq("Statistics", "A die is rolled. What fraction represents a 6?", ["1/2", "1/4", "1/6", "1/3"], "C", "easy", "A standard die has six equally likely outcomes."),
    mcq("Number Properties", "Which number is prime?", ["21", "29", "33", "39"], "B", "easy", "29 has no positive divisors other than 1 and itself."),
    mcq("Number Properties", "Which number is even?", ["17", "23", "28", "31"], "C", "easy", "28 is divisible by 2."),
    mcq("Number Properties", "What is 7 squared?", ["14", "49", "21", "42"], "B", "easy", "7 squared is 7 × 7 = 49."),
    mcq("Number Properties", "Which number is divisible by both 2 and 3?", ["12", "14", "16", "20"], "A", "medium", "12 is even and also has a digit sum divisible by 3."),
    mcq("Number Properties", "What is the next number: 2, 4, 8, 16, ...?", ["24", "30", "32", "36"], "C", "easy", "Each number is twice the previous number."),
  ],
};

const scienceTopic = {
  subject: "Science",
  title: "General Science Essentials",
  description: "Matter, biology, forces, energy, Earth and space, cells and scientific inquiry.",
  questions: [
    mcq("Matter", "Which state of matter has a fixed volume but takes the shape of its container?", ["Solid", "Liquid", "Gas", "Plasma"], "B", "easy", "Liquids have fixed volume and variable shape."),
    mcq("Matter", "What is the smallest unit of an element?", ["Cell", "Atom", "Molecule", "Tissue"], "B", "easy", "An atom is the smallest unit retaining an element's properties."),
    mcq("Matter", "Which change turns liquid water into ice?", ["Melting", "Freezing", "Evaporation", "Condensation"], "B", "easy", "Freezing removes heat and changes liquid water to solid ice."),
    mcq("Matter", "Which gas do humans need for respiration?", ["Nitrogen", "Carbon dioxide", "Oxygen", "Hydrogen"], "C", "easy", "Cells use oxygen for aerobic respiration."),
    mcq("Matter", "What instrument measures temperature?", ["Barometer", "Thermometer", "Ammeter", "Ruler"], "B", "easy", "A thermometer measures temperature."),
    mcq("Living Things", "Which kingdom contains multicellular organisms that make their own food?", ["Animals", "Plants", "Fungi", "Bacteria"], "B", "easy", "Plants use photosynthesis to make food."),
    mcq("Living Things", "What process do plants use to make food?", ["Respiration", "Fermentation", "Photosynthesis", "Digestion"], "C", "easy", "Photosynthesis uses light energy to produce glucose."),
    mcq("Living Things", "Which part of a plant absorbs water?", ["Leaves", "Flowers", "Roots", "Fruit"], "C", "easy", "Root hairs absorb water and minerals."),
    mcq("Living Things", "Which organ pumps blood?", ["Lungs", "Heart", "Brain", "Kidney"], "B", "easy", "The heart pumps blood through the circulatory system."),
    mcq("Living Things", "Which category describes animals that eat only plants?", ["Carnivores", "Omnivores", "Herbivores", "Decomposers"], "C", "easy", "Herbivores primarily eat plants."),
    mcq("Forces & Motion", "What force pulls objects toward Earth?", ["Friction", "Gravity", "Magnetism", "Electricity"], "B", "easy", "Gravity attracts masses toward one another."),
    mcq("Forces & Motion", "Which force opposes motion between surfaces?", ["Gravity", "Friction", "Tension", "Buoyancy"], "B", "easy", "Friction acts against relative motion."),
    mcq("Forces & Motion", "Speed is distance divided by what?", ["Mass", "Time", "Force", "Volume"], "B", "easy", "Average speed equals distance divided by time."),
    mcq("Forces & Motion", "A car turns but its speed stays constant. Its velocity...", ["Is unchanged", "Is changing", "Becomes zero", "Becomes negative"], "B", "medium", "Velocity includes direction, so a turn changes velocity."),
    mcq("Forces & Motion", "What unit measures force?", ["Watt", "Newton", "Joule", "Volt"], "B", "easy", "The SI unit of force is the newton."),
    mcq("Energy", "Which energy conversion occurs in a battery-powered torch?", ["Light to chemical", "Chemical to electrical to light", "Heat to sound", "Nuclear to mechanical"], "B", "medium", "Chemical energy becomes electrical energy and then light."),
    mcq("Energy", "Which source is renewable?", ["Coal", "Natural gas", "Solar", "Oil"], "C", "easy", "Solar energy comes from the continuously available Sun."),
    mcq("Energy", "What unit measures electrical energy?", ["Joule", "Newton", "Metre", "Second"], "A", "medium", "Electrical energy can be measured in joules."),
    mcq("Energy", "A stretched spring stores which energy?", ["Elastic potential", "Sound", "Chemical", "Nuclear"], "A", "easy", "A deformed elastic object stores elastic potential energy."),
    mcq("Energy", "What is the main energy source for Earth's climate system?", ["Moon", "Sun", "Earth core", "Ocean"], "B", "easy", "Solar radiation supplies most energy to Earth's climate."),
    mcq("Earth & Space", "Which planet is known as the Red Planet?", ["Venus", "Mars", "Jupiter", "Mercury"], "B", "easy", "Iron minerals give Mars a reddish appearance."),
    mcq("Earth & Space", "What causes day and night?", ["Earth orbiting Sun", "Moon orbiting Earth", "Earth rotation", "Sun rotation"], "C", "easy", "Earth's rotation exposes different regions to sunlight."),
    mcq("Earth & Space", "What is Earth's largest ocean?", ["Atlantic", "Indian", "Pacific", "Arctic"], "C", "easy", "The Pacific is Earth's largest and deepest ocean."),
    mcq("Earth & Space", "What is the centre of the Solar System?", ["Earth", "Moon", "Sun", "Jupiter"], "C", "easy", "The Sun is the star around which planets orbit."),
    mcq("Earth & Space", "Which layer surrounds Earth and contains gases?", ["Atmosphere", "Core", "Mantle", "Crust"], "A", "easy", "The atmosphere is the envelope of gases around Earth."),
    mcq("Cells", "Which organelle controls a cell?", ["Nucleus", "Vacuole", "Cell wall", "Cytoplasm"], "A", "easy", "The nucleus contains genetic material and controls activities."),
    mcq("Cells", "Which structure is found in plant cells but not animal cells?", ["Cell membrane", "Mitochondria", "Cell wall", "Nucleus"], "C", "easy", "Plant cells have a rigid cell wall."),
    mcq("Cells", "Where does aerobic respiration occur mainly?", ["Mitochondria", "Chloroplast", "Vacuole", "Ribosome"], "A", "medium", "Mitochondria are the main site of aerobic respiration."),
    mcq("Cells", "What is the gel-like material inside a cell?", ["Cytoplasm", "Nucleus", "Membrane", "DNA"], "A", "easy", "Cytoplasm fills much of the cell."),
    mcq("Cells", "Which tissue carries water in plants?", ["Phloem", "Xylem", "Skin", "Muscle"], "B", "easy", "Xylem transports water and minerals."),
    mcq("Scientific Method", "What is a hypothesis?", ["A proven fact", "A testable explanation", "A final conclusion", "An instrument"], "B", "easy", "A hypothesis is a testable proposed explanation."),
    mcq("Scientific Method", "What is the variable changed by a scientist?", ["Dependent", "Controlled", "Independent", "Constant"], "C", "medium", "The independent variable is deliberately changed."),
    mcq("Scientific Method", "Why repeat an experiment?", ["To hide errors", "To improve reliability", "To change results", "To remove variables"], "B", "easy", "Repeated trials show whether results are consistent."),
    mcq("Scientific Method", "What is data?", ["Only photographs", "Recorded observations or measurements", "A guess", "A theory"], "B", "easy", "Data are recorded observations or measurements."),
    mcq("Scientific Method", "Which graph best shows a change over time?", ["Line graph", "Pie chart", "Pictogram", "Table only"], "A", "medium", "A line graph clearly shows trends over time."),
  ],
};

const historyTopic = {
  subject: "History",
  title: "World History Essentials",
  description: "Ancient civilizations, revolutions, modern India, world wars and historical evidence.",
  questions: [
    mcq("Ancient Civilizations", "Which civilization built the pyramids at Giza?", ["Roman", "Egyptian", "Mayan", "Chinese"], "B", "easy", "Ancient Egyptians built the Giza pyramids."),
    mcq("Ancient Civilizations", "Which river supported Mesopotamian civilization?", ["Nile", "Amazon", "Tigris and Euphrates", "Thames"], "C", "medium", "Mesopotamia developed between the Tigris and Euphrates."),
    mcq("Ancient Civilizations", "Which ancient city is associated with Roman civilization?", ["Athens", "Sparta", "Rome", "Alexandria"], "C", "easy", "Rome was the centre of Roman civilization."),
    mcq("Ancient Civilizations", "The Indus Valley Civilization is known for...", ["Railways", "Planned cities", "Printing presses", "Steam engines"], "B", "medium", "Indus cities had planned streets and drainage."),
    mcq("Ancient Civilizations", "Writing on clay tablets was common in...", ["Mesopotamia", "Inca Empire", "Australia", "Iceland"], "A", "medium", "Mesopotamians used cuneiform writing on clay."),
    mcq("Historical Evidence", "A letter written during an event is usually...", ["Primary source", "Secondary source", "Fiction", "Myth"], "A", "easy", "A primary source was created at or near the event."),
    mcq("Historical Evidence", "A modern historian's analysis of old records is...", ["Primary source", "Secondary source", "Artefact", "Chronicle"], "B", "easy", "Secondary sources interpret primary evidence."),
    mcq("Historical Evidence", "Coins help historians study...", ["Economy and rulers", "Clouds", "Tides", "Plant growth"], "A", "easy", "Coins provide evidence about rulers, trade and economy."),
    mcq("Historical Evidence", "Carbon dating is used to estimate...", ["Age of organic remains", "Map scale", "Population density", "Weather"], "A", "medium", "Carbon dating estimates the age of once-living material."),
    mcq("Historical Evidence", "Which is a written primary source?", ["A modern textbook", "A diary from the period", "A later documentary", "A museum label"], "B", "easy", "A contemporary diary is a primary written source."),
    mcq("Revolutions", "The French Revolution began in...", ["1789", "1492", "1914", "1947"], "A", "easy", "The French Revolution began in 1789."),
    mcq("Revolutions", "Which idea was central to the Enlightenment?", ["Divine inheritance", "Reason and individual rights", "Absolute monarchy", "Feudal loyalty"], "B", "easy", "Enlightenment thinkers emphasized reason and rights."),
    mcq("Revolutions", "The Industrial Revolution began in...", ["Britain", "Japan", "India", "Brazil"], "A", "easy", "Industrial mechanization began in Britain."),
    mcq("Revolutions", "The American Revolution led to independence from...", ["France", "Britain", "Spain", "Portugal"], "B", "easy", "The thirteen colonies won independence from Britain."),
    mcq("Revolutions", "Which invention improved steam power?", ["Steam engine", "Telescope", "Compass", "Printing press"], "A", "medium", "Steam engines became central to factories and transport."),
    mcq("World Wars", "World War I began in...", ["1914", "1939", "1945", "1911"], "A", "easy", "World War I began in 1914."),
    mcq("World Wars", "World War II began in...", ["1914", "1939", "1945", "1929"], "B", "easy", "World War II began in 1939."),
    mcq("World Wars", "Which organization was founded after World War II?", ["League of Nations", "United Nations", "NATO only", "European Union"], "B", "easy", "The United Nations was founded in 1945."),
    mcq("World Wars", "The Treaty of Versailles ended...", ["World War I", "World War II", "The Cold War", "The American Revolution"], "A", "easy", "The Treaty of Versailles formally ended World War I."),
    mcq("World Wars", "Which country led the Axis Powers with Germany and Italy?", ["Japan", "Canada", "India", "Australia"], "A", "medium", "Japan was a major Axis power."),
    mcq("Modern India", "When did India gain independence?", ["1947", "1950", "1930", "1942"], "A", "easy", "India became independent on 15 August 1947."),
    mcq("Modern India", "Who is associated with non-violent civil disobedience?", ["M. K. Gandhi", "Napoleon", "Nelson Mandela", "Karl Marx"], "A", "easy", "Gandhi led major non-violent resistance movements."),
    mcq("Modern India", "The Dandi March opposed...", ["Salt tax", "Income tax", "Railways", "Land tax"], "A", "medium", "The 1930 Dandi March challenged the British salt monopoly."),
    mcq("Modern India", "Which body adopted India's Constitution?", ["Constituent Assembly", "Parliament", "Rajya Sabha", "Supreme Court"], "A", "easy", "The Constituent Assembly adopted the Constitution in 1949."),
    mcq("Modern India", "India became a republic in...", ["1947", "1950", "1952", "1949"], "B", "easy", "The Constitution came into force on 26 January 1950."),
    mcq("Independence Movements", "The Quit India Movement began in...", ["1942", "1857", "1930", "1947"], "A", "easy", "The Quit India Movement was launched in 1942."),
    mcq("Independence Movements", "The revolt of 1857 began in...", ["Bombay", "Calcutta", "Meerut", "Madras"], "C", "easy", "The uprising began in Meerut."),
    mcq("Independence Movements", "Which act introduced separate communal electorates?", ["Morley-Minto Reforms", "Rowlatt Act", "Regulating Act", "Pitts India Act"], "A", "hard", "The Morley-Minto reforms introduced separate electorates."),
    mcq("Independence Movements", "Who founded the Indian National Congress?", ["A. O. Hume", "Bal Gangadhar Tilak", "Subhas Bose", "Jawaharlal Nehru"], "A", "medium", "A. O. Hume helped found the Indian National Congress."),
    mcq("Independence Movements", "The Jallianwala Bagh massacre took place in...", ["Amritsar", "Delhi", "Lucknow", "Calcutta"], "A", "easy", "It occurred in Amritsar in 1919."),
    mcq("Empires & Leadership", "Which institution represented the British Crown in India before 1947?", ["Viceroy", "President", "Prime Minister", "Governor-General only"], "A", "medium", "The Viceroy represented the Crown and governed British India."),
    mcq("Empires & Leadership", "The partition of British India created...", ["India and Pakistan", "India and China", "Pakistan and Nepal", "India and Bangladesh"], "A", "easy", "Partition created India and Pakistan in 1947."),
    mcq("Empires & Leadership", "The Mughal Empire is associated with...", ["Babur", "Ashoka", "Akbar", "Both Babur and Akbar"], "D", "medium", "Babur founded the dynasty and Akbar was one of its major rulers."),
    mcq("Empires & Leadership", "Ashoka is linked with the spread of...", ["Buddhism", "Zoroastrianism", "Sikhism", "Jainism"], "A", "easy", "Ashoka promoted Buddhist ideals after the Kalinga War."),
    mcq("Empires & Leadership", "The Mauryan Empire was founded by...", ["Chandragupta Maurya", "Harsha", "Shivaji", "Akbar"], "A", "easy", "Chandragupta Maurya founded the Mauryan Empire."),
  ],
};

const topics = [
  codingTopic,
  mathsTopic,
  scienceTopic,
  historyTopic,
  ...additionalTopics,
];

async function validateAndUpsertTopic(topic) {
  if (topic.questions.length < 35) {
    throw new Error(
      `${topic.title} has ${topic.questions.length} questions; at least 35 are required.`,
    );
  }

  const subtopics = new Set(topic.questions.map((question) => question.subtopic));
  if (subtopics.size < 3) {
    throw new Error(
      `${topic.title} must contain at least 3 distinct subtopics.`,
    );
  }

  for (const question of topic.questions) {
    const labels = ["A", "B", "C", "D"];
    if (!labels.every((label) => typeof question.options[label] === "string")) {
      throw new Error(`Question "${question.question}" must have all A-D options.`);
    }
    if (!labels.includes(question.correct)) {
      throw new Error(`Question "${question.question}" has an invalid correct label.`);
    }
    if (!["easy", "medium", "hard"].includes(question.difficulty)) {
      throw new Error(`Question "${question.question}" has an invalid difficulty.`);
    }
  }

  const { data: existingTopic, error: topicError } = await supabase
    .from("quiz_topics")
    .select("id")
    .eq("subject", topic.subject)
    .eq("title", topic.title)
    .maybeSingle();

  if (topicError) throw topicError;

  let topicId = existingTopic?.id;

  if (topicId) {
    const { error: updateError } = await supabase
      .from("quiz_topics")
      .update({
        subject: topic.subject,
        title: topic.title,
        description: topic.description,
        question_count: 30,
        is_active: true,
      })
      .eq("id", topicId);

    if (updateError) throw updateError;
  } else {
    const { data: createdTopic, error: createError } = await supabase
      .from("quiz_topics")
      .insert({
        subject: topic.subject,
        title: topic.title,
        description: topic.description,
        question_count: 30,
        is_active: true,
      })
      .select("id")
      .single();

    if (createError) throw createError;
    topicId = createdTopic.id;
  }

  for (const question of topic.questions) {
    const { data: existingQuestion, error: questionLookupError } = await supabase
      .from("quiz_questions")
      .select("id")
      .eq("topic_id", topicId)
      .eq("question_text", question.question)
      .maybeSingle();

    if (questionLookupError) throw questionLookupError;

    let questionId = existingQuestion?.id;
    const questionPayload = {
      topic_id: topicId,
      question_text: question.question,
      subtopic: question.subtopic,
      explanation: question.explanation,
      difficulty: question.difficulty,
      is_active: true,
    };

    if (questionId) {
      const { error: updateError } = await supabase
        .from("quiz_questions")
        .update(questionPayload)
        .eq("id", questionId);

      if (updateError) throw updateError;
    } else {
      const { data: createdQuestion, error: createError } = await supabase
        .from("quiz_questions")
        .insert(questionPayload)
        .select("id")
        .single();

      if (createError) throw createError;
      questionId = createdQuestion.id;
    }

    const optionRows = ["A", "B", "C", "D"].map((label) => ({
      question_id: questionId,
      label,
      option_text: question.options[label],
      is_correct: label === question.correct,
    }));

    const { error: optionsError } = await supabase
      .from("quiz_options")
      .upsert(optionRows, { onConflict: "question_id,label" });

    if (optionsError) throw optionsError;

    const { data: storedOptions, error: validationError } = await supabase
      .from("quiz_options")
      .select("id,is_correct")
      .eq("question_id", questionId);

    if (validationError) throw validationError;

    const correctOptions = storedOptions.filter((option) => option.is_correct);
    if (correctOptions.length !== 1) {
      throw new Error(
        `Question "${question.question}" has ${correctOptions.length} correct options after seeding.`,
      );
    }
  }

  const { count: activeCount, error: countError } = await supabase
    .from("quiz_questions")
    .select("id", { count: "exact", head: true })
    .eq("topic_id", topicId)
    .eq("is_active", true);

  if (countError) throw countError;
  if (!activeCount || activeCount < 35) {
    throw new Error(`${topic.title} must have at least 35 active questions.`);
  }

  const { data: activeQuestions, error: subtopicError } = await supabase
    .from("quiz_questions")
    .select("subtopic")
    .eq("topic_id", topicId)
    .eq("is_active", true);

  if (subtopicError) throw subtopicError;
  const distinctSubtopics = new Set(
    activeQuestions.map((question) => question.subtopic),
  );

  if (distinctSubtopics.size < 3) {
    throw new Error(`${topic.title} must have at least 3 distinct subtopics.`);
  }

  return { topicId, activeCount };
}

async function main() {
  if (topics.length < 4) {
    throw new Error("At least 4 quiz topics are required.");
  }

  const topicsToSeed = process.argv.includes("--new-topics-only")
    ? additionalTopics
    : topics;

  for (const topic of topicsToSeed) {
    const result = await validateAndUpsertTopic(topic);
    console.log(
      `Seeded ${topic.title}: ${result.activeCount} active questions.`,
    );
  }

  console.log("Quiz seed completed successfully.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
