// Colorful callout system.
// Built-in:   :::tip  :::info  :::note  :::warning  :::danger
// Custom:     :::usecase  :::analogy  :::interview  :::recap  :::fromnotes
//             :::mistake  :::syntax  :::lab
// Any callout accepts a custom title:  :::tip[Use f-strings]
import React from 'react';
import clsx from 'clsx';
import AdmonitionLayout from '@theme/Admonition/Layout';
import DefaultTypes from '@theme-original/Admonition/Types';

function Emoji({children}) {
  return (
    <span className="emoji-icon" aria-hidden="true">
      {children}
    </span>
  );
}

function makeType({type, alertClass, emoji, title}) {
  function AdmonitionType(props) {
    return (
      <AdmonitionLayout
        icon={<Emoji>{emoji}</Emoji>}
        title={title}
        {...props}
        type={type}
        className={clsx('alert', alertClass, props.className)}>
        {props.children}
      </AdmonitionLayout>
    );
  }
  AdmonitionType.displayName = `Admonition_${type}`;
  return AdmonitionType;
}

const types = {
  // built-ins restyled with emoji icons + friendlier default titles
  note: makeType({type: 'note', alertClass: 'alert--secondary', emoji: '📝', title: 'Note'}),
  tip: makeType({type: 'tip', alertClass: 'alert--success', emoji: '💡', title: 'Pro Tip'}),
  info: makeType({type: 'info', alertClass: 'alert--info', emoji: 'ℹ️', title: 'Good to Know'}),
  warning: makeType({type: 'warning', alertClass: 'alert--warning', emoji: '⚠️', title: 'Warning'}),
  danger: makeType({type: 'danger', alertClass: 'alert--danger', emoji: '🚫', title: 'Danger'}),
  // custom study-note callouts
  usecase: makeType({type: 'usecase', alertClass: 'alert--usecase', emoji: '🏭', title: 'Industry Use Case'}),
  analogy: makeType({type: 'analogy', alertClass: 'alert--analogy', emoji: '🧠', title: 'Analogy'}),
  interview: makeType({type: 'interview', alertClass: 'alert--interview', emoji: '🎤', title: 'Interview Question'}),
  recap: makeType({type: 'recap', alertClass: 'alert--recap', emoji: '✅', title: 'Quick Recap'}),
  fromnotes: makeType({type: 'fromnotes', alertClass: 'alert--fromnotes', emoji: '📓', title: 'From Your Class Notes'}),
  mistake: makeType({type: 'mistake', alertClass: 'alert--mistake', emoji: '⚠️', title: 'Common Mistake'}),
  syntax: makeType({type: 'syntax', alertClass: 'alert--syntax', emoji: '🧾', title: 'Syntax'}),
  lab: makeType({type: 'lab', alertClass: 'alert--lab', emoji: '🧪', title: 'Try It Yourself'}),
};

export default {
  ...DefaultTypes,
  ...types,
};
