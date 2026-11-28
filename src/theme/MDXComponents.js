// Components available in every .mdx file without importing them.
import MDXComponents from '@theme-original/MDXComponents';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import Flow from '@site/src/components/Flow';
import Quiz from '@site/src/components/Quiz';
import CardGrid from '@site/src/components/CardGrid';
import Timeline from '@site/src/components/Timeline';
import Terminal from '@site/src/components/Terminal';
import Figure from '@site/src/components/Figure';
import DataFrame from '@site/src/components/DataFrame';
import PartOverview from '@site/src/components/PartOverview';
import SlicingPlayground from '@site/src/components/Playgrounds/SlicingPlayground';
import AliasingDemo from '@site/src/components/Playgrounds/AliasingDemo';
import ConcurrencyTimeline from '@site/src/components/Playgrounds/ConcurrencyTimeline';
import BroadcastingDemo from '@site/src/components/Playgrounds/BroadcastingDemo';
import AxisDemo from '@site/src/components/Playgrounds/AxisDemo';
import JoinVisualizer from '@site/src/components/Playgrounds/JoinVisualizer';
import AIVenn from '@site/src/components/Playgrounds/AIVenn';
import SqlResult from '@site/src/components/SqlResult';
import SSMSWindow from '@site/src/components/SSMSWindow';

export default {
  ...MDXComponents,
  Tabs,
  TabItem,
  Flow,
  Quiz,
  CardGrid,
  Timeline,
  Terminal,
  Figure,
  DataFrame,
  PartOverview,
  SlicingPlayground,
  AliasingDemo,
  ConcurrencyTimeline,
  BroadcastingDemo,
  AxisDemo,
  JoinVisualizer,
  AIVenn,
  SqlResult,
  SSMSWindow,
};
