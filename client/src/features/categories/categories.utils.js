// Turns a flat (already sorted) list into a tree using parent_category_id.
// Categories whose parent isn't in the list are treated as roots.
export const buildCategoryTree = (categories) => {
  const nodes = new Map(categories.map((cat) => [cat.category_id, { ...cat, children: [] }]));
  const roots = [];
  for (const node of nodes.values()) {
    const parent = nodes.get(node.parent_category_id);
    (parent ? parent.children : roots).push(node);
  }
  return roots;
};

// IDs of a category and all of its descendants (they can't become its parent).
export const getSubtreeIds = (categories, rootId) => {
  const ids = new Set([rootId]);
  let added = true;
  while (added) {
    added = false;
    for (const cat of categories) {
      if (ids.has(cat.parent_category_id) && !ids.has(cat.category_id)) {
        ids.add(cat.category_id);
        added = true;
      }
    }
  }
  return ids;
};
