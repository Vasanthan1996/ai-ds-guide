// Wraps every doc page: applies the part's color theme and, for modules,
// renders the animated ModuleHeader from front matter.
import React from 'react';
import Content from '@theme-original/DocItem/Content';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import ModuleHeader from '@site/src/components/ModuleHeader';
import {getPart} from '@site/src/data/curriculum';

export default function ContentWrapper(props) {
  const {frontMatter, metadata} = useDoc();
  const part = frontMatter.part !== undefined ? getPart(frontMatter.part) : null;
  const style = part ? {'--part-color': part.color, '--part-color2': part.color2} : undefined;
  return (
    <div style={style} className="doc-part-scope">
      {frontMatter.module && <ModuleHeader frontMatter={frontMatter} title={metadata.title} />}
      <Content {...props} />
    </div>
  );
}
