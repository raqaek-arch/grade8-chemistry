/* =====================================================================
   Complete Step-Type → Component Registry (Worlds 1, 2, 3)
   ZERO placeholders remain — every route & step is live and interactive!
   ===================================================================== */
import StepPlaceholder from './StepPlaceholder';
import VideoStep from './VideoStep';
import FlipCards from './FlipCards';
import PredictionHook from './PredictionHook';
import SegmentedExplainer from './SegmentedExplainer';
import SortGame from './SortGame';
import QuickClassifier from './QuickClassifier';
import SequentialChain from './SequentialChain';
import PeerActivity from './PeerActivity';
import ExitQuiz from './ExitQuiz';
import CriticalThinkerLab from './CriticalThinkerLab';

// Side-effect import registering World 2 SVG explainer scenes
import './world2Explainers';

// World 1 labs
import AtomShellsLab from '../labs/AtomShellsLab';
import ChargePuzzleLab from '../labs/ChargePuzzleLab';
import MoleculeBuilderLab from '../labs/MoleculeBuilderLab';
import DetectiveLab from '../labs/DetectiveLab';

// World 2 labs
import PhysicsBalanceScale from '../labs/PhysicsBalanceScale';
import VirtualChemLab from '../labs/VirtualChemLab';

// World 3 labs
import LitmusAndPHLab from '../labs/LitmusAndPHLab';
import NeutralizationLab from '../labs/NeutralizationLab';
import {
  IonizationAndUsesLab,
  MaiBottlePuzzleLab,
  ConceptMapLab,
  PerformanceTaskLab,
} from '../labs/World3InteractiveLabs';

export const ENGINES = {
  // Core pedagogical engines (used across all 3 worlds)
  video: VideoStep,
  cards: FlipCards,
  predict: PredictionHook,
  story: PredictionHook,
  explainer: SegmentedExplainer,
  sort: SortGame,
  classifier: QuickClassifier,
  chain: SequentialChain,
  peer: PeerActivity,
  warmup: ExitQuiz,
  exit: ExitQuiz,

  // World 1 interactive labs & enrichment
  atomShells: AtomShellsLab,
  chargePuzzle: ChargePuzzleLab,
  moleculeBuilder: MoleculeBuilderLab,
  detective: DetectiveLab,

  // World 2 interactive labs & enrichment
  balance: PhysicsBalanceScale,
  virtualLab: VirtualChemLab,
  criticalThinker: CriticalThinkerLab,

  // World 3 interactive labs & Performance Task
  litmusLab: LitmusAndPHLab,
  neutralization: NeutralizationLab,
  ionization: IonizationAndUsesLab,
  uses: IonizationAndUsesLab,
  oxides: IonizationAndUsesLab,
  maiPuzzle: MaiBottlePuzzleLab,
  conceptMap: ConceptMapLab,
  performanceTask: PerformanceTaskLab,
};

export const getEngine = (type) => ENGINES[type] || StepPlaceholder;
