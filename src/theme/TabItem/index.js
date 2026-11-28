// Adds a print-only label to every tab panel so PDFs show ALL tabs (Windows / macOS / Linux, before / after…).
import React from 'react';
import TabItem from '@theme-original/TabItem';

export default function TabItemWrapper(props) {
  return (
    <TabItem {...props}>
      <div className="print-only tab-print-label">{props.label ?? props.value}</div>
      {props.children}
    </TabItem>
  );
}
