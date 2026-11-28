// Adds the "Mark complete" progress tracker + part PDF link under every module.
import React from 'react';
import Footer from '@theme-original/DocItem/Footer';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import MarkComplete from '@site/src/components/MarkComplete';

export default function FooterWrapper(props) {
  const {frontMatter, metadata} = useDoc();
  return (
    <>
      {frontMatter.module && (
        <MarkComplete path={metadata.permalink} partNum={frontMatter.part} />
      )}
      <Footer {...props} />
    </>
  );
}
