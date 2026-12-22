import {
  componentOf,
  labelOf,
  leafDirectiveAs,
  mapTree,
} from "@r_masseater/entry-markdown/remark-tree";
import { Option, pipe } from "effect";
import type { Root } from "mdast";
import type { LeafDirective } from "mdast-util-directive";
import type { MdxJsxFlowElement } from "mdast-util-mdx-jsx";
import type { Plugin } from "unified";

const playerOf = (node: LeafDirective): Option.Option<MdxJsxFlowElement> =>
  pipe(
    Option.fromNullishOr(node.attributes),
    Option.flatMap((attributes) => Option.fromNullishOr(attributes["id"])),
    Option.map((id) => componentOf({ name: "YouTube", attributes: { id, title: labelOf(node) } })),
  );

export const remarkYouTube: Plugin<[], Root> = () =>
  mapTree(leafDirectiveAs({ directive: "youtube", element: playerOf }));
