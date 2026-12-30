import React from "react";
import katex from "katex";
import "katex/contrib/mhchem";
import "katex/dist/katex.min.css";

export default function Formula({value}){
 const html=katex.renderToString(value,{trust:false,throwOnError:false,strict:"ignore",maxSize:10});
 return <span className="math-content" dangerouslySetInnerHTML={{__html:html}}/>;
}
