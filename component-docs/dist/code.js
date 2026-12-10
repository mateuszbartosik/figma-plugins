"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __async = (__this, __arguments, generator) => {
    return new Promise((resolve2, reject) => {
      var fulfilled = (value) => {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      };
      var rejected = (value) => {
        try {
          step(generator.throw(value));
        } catch (e) {
          reject(e);
        }
      };
      var step = (x) => x.done ? resolve2(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
      step((generator = generator.apply(__this, __arguments)).next());
    });
  };

  // src/links.ts
  function readPrivate(node, key) {
    try {
      return node.getPluginData(key);
    } catch (e) {
      return "";
    }
  }
  function clearPrivate(node, key) {
    try {
      if (node.getPluginData(key))
        node.setPluginData(key, "");
    } catch (e) {
    }
  }
  function getLink(node, key) {
    return node.getSharedPluginData(NS, key) || readPrivate(node, key);
  }
  function setLink(node, key, value) {
    node.setSharedPluginData(NS, key, value);
    clearPrivate(node, key);
  }
  function linkNodes(source, doc) {
    setLink(source, KEY_DOC, doc.id);
    setLink(doc, KEY_SOURCE, source.id);
  }
  function saveDocMeta(doc, opts, description, componentDescription = "") {
    setLink(doc, KEY_OPTS, JSON.stringify(opts));
    setLink(doc, KEY_DESC, description);
    setLink(doc, KEY_COMP_DESC, componentDescription);
  }
  function readDocOptions(doc) {
    const raw = getLink(doc, KEY_OPTS);
    if (!raw)
      return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }
  function readDocSourceId(doc) {
    return getLink(doc, KEY_SOURCE);
  }
  function readSourceDocId(source) {
    return getLink(source, KEY_DOC);
  }
  function isDocFrame(node) {
    return readDocSourceId(node) !== "";
  }
  function isComponent(node) {
    return node.type === "COMPONENT" || node.type === "COMPONENT_SET";
  }
  function linkedDoc(source, resolve2) {
    return __async(this, null, function* () {
      const id = readSourceDocId(source);
      if (!id)
        return null;
      const doc = yield resolve2(id);
      if (!doc || doc.type !== "FRAME")
        return null;
      return readDocSourceId(doc) === source.id ? doc : null;
    });
  }
  function linkedSource(doc, resolve2) {
    return __async(this, null, function* () {
      const id = readDocSourceId(doc);
      if (!id)
        return null;
      const source = yield resolve2(id);
      if (!source || !isComponent(source))
        return null;
      return readSourceDocId(source) === doc.id ? source : null;
    });
  }
  function pickDescription(docText, componentDescription, lastComponentDescription = "") {
    const written = (docText != null ? docText : "").trim();
    const fromComponent = (componentDescription != null ? componentDescription : "").trim();
    const showsLastComponentText = written !== "" && written === (lastComponentDescription != null ? lastComponentDescription : "").trim();
    if (written && written !== DESC_PLACEHOLDER && !showsLastComponentText)
      return docText;
    return fromComponent || DESC_PLACEHOLDER;
  }
  var NS, KEY_DOC, KEY_SOURCE, KEY_OPTS, KEY_DESC, KEY_COMP_DESC, DESC_PLACEHOLDER;
  var init_links = __esm({
    "src/links.ts"() {
      "use strict";
      NS = "componentdocs";
      KEY_DOC = "docId";
      KEY_SOURCE = "sourceId";
      KEY_OPTS = "options";
      KEY_DESC = "description";
      KEY_COMP_DESC = "componentDescription";
      DESC_PLACEHOLDER = "Add a description for this component\u2026";
    }
  });

  // src/layout.ts
  function docWidths(variantWidths, showsVariantGrid) {
    const contentW = showsVariantGrid ? Math.max(MIN_CONTENT_W, ...variantWidths) : MIN_CONTENT_W;
    return { contentW, docW: contentW + PAD_H * 2 };
  }
  var PAD_H, MIN_CONTENT_W;
  var init_layout = __esm({
    "src/layout.ts"() {
      "use strict";
      PAD_H = 24;
      MIN_CONTENT_W = 512;
    }
  });

  // src/docs.ts
  function resolveLiveNode(id) {
    return __async(this, null, function* () {
      if (!id)
        return null;
      let node = null;
      try {
        node = yield figma.getNodeByIdAsync(id);
      } catch (e) {
        return null;
      }
      if (!node)
        return null;
      if (node.removed)
        return null;
      return node;
    });
  }
  function loadFonts() {
    return __async(this, null, function* () {
      yield Promise.all([
        figma.loadFontAsync({ family: "Inter", style: "Regular" }),
        figma.loadFontAsync({ family: "Inter", style: "Medium" }),
        figma.loadFontAsync({ family: "Inter", style: "Bold" })
      ]);
    });
  }
  function rgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return { r: (n >> 16 & 255) / 255, g: (n >> 8 & 255) / 255, b: (n & 255) / 255 };
  }
  function fill(hex) {
    return { type: "SOLID", color: rgb(hex) };
  }
  function frame(name) {
    const f = figma.createFrame();
    f.name = name;
    f.fills = [];
    f.clipsContent = false;
    return f;
  }
  function vStack(f, w, gap, padH = 0, padV = 0) {
    f.layoutMode = "VERTICAL";
    f.itemSpacing = gap;
    f.paddingLeft = padH;
    f.paddingRight = padH;
    f.paddingTop = padV;
    f.paddingBottom = padV;
    f.resize(w, 100);
    f.primaryAxisSizingMode = "AUTO";
    f.counterAxisSizingMode = "FIXED";
  }
  function hStack(f, gap, padH = 0, padV = 0) {
    f.layoutMode = "HORIZONTAL";
    f.itemSpacing = gap;
    f.paddingLeft = padH;
    f.paddingRight = padH;
    f.paddingTop = padV;
    f.paddingBottom = padV;
    f.primaryAxisSizingMode = "AUTO";
    f.counterAxisSizingMode = "AUTO";
  }
  function txt(content, size, style, color = "#1A1A1A") {
    const t = figma.createText();
    t.fontName = { family: "Inter", style };
    t.characters = content;
    t.fontSize = size;
    t.fills = [fill(color)];
    return t;
  }
  function pill(label, bg, fg) {
    const f = frame(`pill-${label}`);
    f.fills = [fill(bg)];
    f.cornerRadius = 4;
    hStack(f, 0, 6, 3);
    const t = figma.createText();
    t.fontName = { family: "Inter", style: "Medium" };
    t.characters = label;
    t.fontSize = 10;
    t.fills = [fill(fg)];
    f.appendChild(t);
    return f;
  }
  function componentBadge(name) {
    const f = frame("component-badge");
    f.fills = [fill("#F0F0F0")];
    f.cornerRadius = 4;
    hStack(f, 5, 7, 4);
    const icon = figma.createText();
    icon.fontName = { family: "Inter", style: "Regular" };
    icon.characters = "\u25C6";
    icon.fontSize = 8;
    icon.fills = [fill("#888888")];
    f.appendChild(icon);
    const label = figma.createText();
    label.fontName = { family: "Inter", style: "Medium" };
    label.characters = name;
    label.fontSize = 10;
    label.fills = [fill("#444444")];
    f.appendChild(label);
    return f;
  }
  function hr(w) {
    const f = figma.createFrame();
    f.name = "divider";
    f.fills = [fill("#E6E6E6")];
    f.resize(w, 1);
    return f;
  }
  function tableCell(width, height, child) {
    const cell = frame("cell");
    cell.layoutMode = "HORIZONTAL";
    cell.paddingLeft = 12;
    cell.paddingRight = 12;
    cell.primaryAxisAlignItems = "MIN";
    cell.counterAxisAlignItems = "CENTER";
    cell.resize(width, height);
    cell.primaryAxisSizingMode = "FIXED";
    cell.counterAxisSizingMode = "FIXED";
    child.layoutAlign = "CENTER";
    cell.appendChild(child);
    return cell;
  }
  function buildPropsTable(props, contentW) {
    const col3 = contentW - COL1 - COL2;
    const tableW = contentW;
    const ROW_H = 36;
    const table = frame("props-table");
    table.layoutMode = "VERTICAL";
    table.itemSpacing = 0;
    table.fills = [fill("#FAFAFA")];
    table.cornerRadius = 8;
    table.strokeWeight = 1;
    table.strokes = [fill("#E6E6E6")];
    table.clipsContent = true;
    table.resize(tableW, 100);
    table.primaryAxisSizingMode = "AUTO";
    table.counterAxisSizingMode = "FIXED";
    const headerRow = frame("header-row");
    headerRow.layoutMode = "HORIZONTAL";
    headerRow.itemSpacing = 0;
    headerRow.fills = [fill("#F0F0F0")];
    headerRow.resize(tableW, ROW_H);
    headerRow.primaryAxisSizingMode = "AUTO";
    headerRow.counterAxisSizingMode = "FIXED";
    const colWidths = [COL1, COL2, col3];
    const headers = ["Property", "Type", "Values / Default"];
    headers.forEach((h, i) => {
      const t = txt(h, 11, "Bold", "#6E6E6E");
      t.textAutoResize = "TRUNCATE";
      t.resize(colWidths[i] - 24, 16);
      headerRow.appendChild(tableCell(colWidths[i], ROW_H, t));
    });
    table.appendChild(headerRow);
    props.forEach((prop, idx) => {
      const row = frame("row");
      row.layoutMode = "HORIZONTAL";
      row.itemSpacing = 0;
      row.fills = [fill(idx % 2 === 1 ? "#F7F7F7" : "#FFFFFF")];
      row.resize(tableW, ROW_H);
      row.primaryAxisSizingMode = "AUTO";
      row.counterAxisSizingMode = "FIXED";
      const nameT = txt(prop.name, 12, "Medium");
      nameT.textAutoResize = "TRUNCATE";
      nameT.resize(COL1 - 24, 16);
      row.appendChild(tableCell(COL1, ROW_H, nameT));
      const { bg, fg, label } = typeStyle(prop.type);
      row.appendChild(tableCell(COL2, ROW_H, pill(label, bg, fg)));
      let col3Child;
      if ((prop.type === "INSTANCE_SWAP" || prop.type === "SLOT") && prop.defaultValue) {
        col3Child = componentBadge(prop.defaultValue);
      } else {
        const valStr = prop.options.length > 0 ? prop.options.join(" \xB7 ") : prop.defaultValue ? `Default: ${prop.defaultValue}` : "\u2014";
        const valT = txt(valStr, 11, "Regular", "#6E6E6E");
        valT.textAutoResize = "TRUNCATE";
        valT.resize(col3 - 24, 16);
        col3Child = valT;
      }
      row.appendChild(tableCell(col3, ROW_H, col3Child));
      table.appendChild(row);
    });
    return table;
  }
  function typeStyle(type) {
    var _a;
    return (_a = TYPE_STYLES[type]) != null ? _a : { bg: "#EFF6FF", fg: "#2563EB", label: "Instance swap" };
  }
  function formatVariantName(raw) {
    return raw.split(",").map((part) => {
      var _a, _b;
      return (_b = (_a = part.split("=").pop()) == null ? void 0 : _a.trim()) != null ? _b : part.trim();
    }).join(" / ");
  }
  function buildVariantGrid(componentSet, contentW, maxItems) {
    return __async(this, null, function* () {
      const variants = [...componentSet.children];
      const shown = variants.slice(0, maxItems);
      const grid = frame("variant-grid");
      grid.layoutMode = "HORIZONTAL";
      grid.layoutWrap = "WRAP";
      grid.itemSpacing = 16;
      grid.counterAxisSpacing = 20;
      grid.resize(contentW, 100);
      grid.primaryAxisSizingMode = "FIXED";
      grid.counterAxisSizingMode = "AUTO";
      for (const variant of shown) {
        const wrapper = frame("variant-wrapper");
        wrapper.layoutMode = "VERTICAL";
        wrapper.itemSpacing = 8;
        wrapper.counterAxisAlignItems = "CENTER";
        wrapper.primaryAxisSizingMode = "AUTO";
        wrapper.counterAxisSizingMode = "AUTO";
        const instance = variant.createInstance();
        instance.layoutAlign = "INHERIT";
        instance.layoutSizingHorizontal = "FIXED";
        instance.layoutSizingVertical = "FIXED";
        wrapper.appendChild(instance);
        const label = txt(formatVariantName(variant.name), 10, "Regular", "#6E6E6E");
        label.textAutoResize = "WIDTH_AND_HEIGHT";
        label.textAlignHorizontal = "CENTER";
        wrapper.appendChild(label);
        grid.appendChild(wrapper);
      }
      return grid;
    });
  }
  function transferChildren(from, to) {
    for (const child of [...to.children])
      child.remove();
    for (const child of [...from.children])
      to.appendChild(child);
  }
  function pageOf(node) {
    let p = node.parent;
    while (p && p.type !== "PAGE")
      p = p.parent;
    return p;
  }
  function readExistingDescription(source) {
    return __async(this, null, function* () {
      const doc = yield linkedDoc(source, resolve);
      if (!doc)
        return pickDescription(null, source.description);
      const section = doc.findOne(
        (n) => n.type === "FRAME" && n.name === "description-section"
      );
      const cached = getLink(doc, KEY_DESC);
      const lastComponentText = getLink(doc, KEY_COMP_DESC);
      if (!section)
        return pickDescription(cached, source.description, lastComponentText);
      const texts = section.children.filter((n) => n.type === "TEXT");
      const valueNode = texts[texts.length - 1];
      return pickDescription(valueNode ? valueNode.characters : cached, source.description, lastComponentText);
    });
  }
  function generateDocs(nodeId, options) {
    return __async(this, null, function* () {
      var _a, _b;
      const node = yield figma.getNodeByIdAsync(nodeId);
      if (!node)
        throw new Error("Node not found.");
      if (node.type !== "COMPONENT" && node.type !== "COMPONENT_SET") {
        throw new Error("Select a Component or Component Set.");
      }
      yield loadFonts();
      const isSet = node.type === "COMPONENT_SET";
      const comp = node;
      const descriptionText = yield readExistingDescription(comp);
      const variantCount = isSet ? comp.children.length : 0;
      const showsVariantGrid = options.includeVariants && isSet && variantCount > 0;
      const variantWidths = isSet ? comp.children.map((v) => v.width) : [];
      const { contentW, docW } = docWidths(variantWidths, showsVariantGrid);
      const defs = (_a = comp.componentPropertyDefinitions) != null ? _a : {};
      const props = yield Promise.all(
        Object.entries(defs).map((_0) => __async(this, [_0], function* ([rawName, def]) {
          var _a2;
          let defaultValue = def.defaultValue != null ? String(def.defaultValue) : "";
          if ((def.type === "INSTANCE_SWAP" || def.type === "SLOT") && def.defaultValue) {
            const ref = yield figma.getNodeByIdAsync(String(def.defaultValue));
            if (ref)
              defaultValue = ref.name;
          }
          return {
            name: rawName.includes("#") ? rawName.split("#")[0] : rawName,
            type: def.type,
            options: (_a2 = def.variantOptions) != null ? _a2 : [],
            defaultValue
          };
        }))
      );
      const doc = frame(`\u{1F4C4} ${comp.name} \u2014 Documentation`);
      doc.fills = [fill("#FFFFFF")];
      doc.cornerRadius = 12;
      doc.strokeWeight = 1;
      doc.strokes = [fill("#E6E6E6")];
      doc.clipsContent = false;
      vStack(doc, docW, 0, 0, 0);
      const header = frame("header");
      header.fills = [fill("#F8F8F8")];
      vStack(header, docW, 6, PAD_H, 20);
      const titleRow = frame("title-row");
      hStack(titleRow, 10, 0, 0);
      titleRow.counterAxisAlignItems = "CENTER";
      titleRow.appendChild(txt(comp.name, 20, "Bold"));
      titleRow.appendChild(pill(isSet ? "Component Set" : "Component", "#EFF6FF", "#2563EB"));
      header.appendChild(titleRow);
      const metaParts = [];
      if (props.length > 0)
        metaParts.push(`${props.length} ${props.length === 1 ? "property" : "properties"}`);
      if (isSet && variantCount > 0)
        metaParts.push(`${variantCount} ${variantCount === 1 ? "variant" : "variants"}`);
      header.appendChild(txt(metaParts.join("  \xB7  ") || "No properties", 12, "Regular", "#6E6E6E"));
      doc.appendChild(header);
      doc.appendChild(hr(docW));
      if (options.includeNotes) {
        const notesSection = frame("description-section");
        vStack(notesSection, docW, 8, PAD_H, 20);
        notesSection.appendChild(txt("DESCRIPTION", 10, "Bold", "#AAAAAA"));
        const descText = txt(descriptionText, 13, "Regular", "#6E6E6E");
        notesSection.appendChild(descText);
        descText.textAutoResize = "HEIGHT";
        descText.layoutSizingHorizontal = "FILL";
        doc.appendChild(notesSection);
        doc.appendChild(hr(docW));
      }
      if (options.includeProps) {
        const propsSection = frame("properties-section");
        vStack(propsSection, docW, 12, PAD_H, 20);
        propsSection.appendChild(txt(`PROPERTIES (${props.length})`, 10, "Bold", "#AAAAAA"));
        if (props.length > 0) {
          propsSection.appendChild(buildPropsTable(props, contentW));
        } else {
          propsSection.appendChild(txt("No configurable properties", 13, "Regular", "#CCCCCC"));
        }
        doc.appendChild(propsSection);
      }
      if (showsVariantGrid) {
        doc.appendChild(hr(docW));
        const varSection = frame("variants-section");
        vStack(varSection, docW, 16, PAD_H, 20);
        varSection.appendChild(txt(`VARIANTS (${variantCount})`, 10, "Bold", "#AAAAAA"));
        const MAX_VARIANTS = 24;
        const grid = yield buildVariantGrid(comp, contentW, MAX_VARIANTS);
        varSection.appendChild(grid);
        if (variantCount > MAX_VARIANTS) {
          varSection.appendChild(
            txt(`+ ${variantCount - MAX_VARIANTS} more variants not shown`, 11, "Regular", "#CCCCCC")
          );
        }
        doc.appendChild(varSection);
      }
      const existingDoc = yield linkedDoc(comp, resolve);
      const isUpdate = existingDoc !== null;
      let finalDoc;
      if (existingDoc) {
        transferChildren(doc, existingDoc);
        existingDoc.resize(docW, existingDoc.height);
        if (existingDoc.layoutMode !== "NONE")
          existingDoc.primaryAxisSizingMode = "AUTO";
        existingDoc.name = doc.name;
        doc.remove();
        finalDoc = existingDoc;
      } else {
        const bounds = comp.absoluteBoundingBox;
        ((_b = pageOf(comp)) != null ? _b : figma.currentPage).appendChild(doc);
        doc.x = bounds.x + bounds.width + 80;
        doc.y = bounds.y;
        finalDoc = doc;
      }
      linkNodes(comp, finalDoc);
      saveDocMeta(finalDoc, options, descriptionText, comp.description);
      return { propCount: props.length, variantCount, mode: isUpdate ? "update" : "generate", docId: finalDoc.id };
    });
  }
  function getSelectionInfo() {
    return __async(this, null, function* () {
      var _a;
      const sel = figma.currentPage.selection;
      if (!sel.length)
        return null;
      const selected = sel[0];
      let source = null;
      let docNode = null;
      if (selected.type === "COMPONENT" || selected.type === "COMPONENT_SET") {
        source = selected;
        docNode = yield linkedDoc(source, resolve);
      } else if (isDocFrame(selected)) {
        const resolvedSource = yield linkedSource(selected, resolve);
        if (resolvedSource) {
          source = resolvedSource;
          docNode = selected;
        }
      }
      if (!source)
        return null;
      const hasLiveDoc = docNode !== null && docNode.type === "FRAME";
      const defs = (_a = source.componentPropertyDefinitions) != null ? _a : {};
      return {
        id: source.id,
        name: source.name,
        type: source.type,
        propCount: Object.keys(defs).length,
        variantCount: source.type === "COMPONENT_SET" ? source.children.length : 0,
        mode: hasLiveDoc ? "update" : "generate",
        docId: hasLiveDoc ? docNode.id : null,
        options: hasLiveDoc ? readDocOptions(docNode) : null
      };
    });
  }
  var resolve, COL1, COL2, TYPE_STYLES;
  var init_docs = __esm({
    "src/docs.ts"() {
      "use strict";
      init_links();
      init_layout();
      resolve = (id) => resolveLiveNode(id);
      COL1 = 160;
      COL2 = 100;
      TYPE_STYLES = {
        VARIANT: { bg: "#F3EEFF", fg: "#7C3AED", label: "Variant" },
        BOOLEAN: { bg: "#F0FDF9", fg: "#0D9488", label: "Boolean" },
        TEXT: { bg: "#FFFBEB", fg: "#B45309", label: "Text" },
        INSTANCE_SWAP: { bg: "#EFF6FF", fg: "#2563EB", label: "Instance swap" },
        SLOT: { bg: "#EEF2FF", fg: "#4338CA", label: "Slot" }
      };
    }
  });

  // src/code.ts
  var require_code = __commonJS({
    "src/code.ts"(exports) {
      init_docs();
      figma.showUI(__html__, { width: 360, height: 540, title: "Component Docs" });
      figma.ui.onmessage = (msg) => __async(exports, null, function* () {
        if (msg.type === "init") {
          const info = yield getSelectionInfo();
          figma.ui.postMessage(info ? { type: "context", info } : { type: "no-selection" });
        }
        if (msg.type === "generate") {
          try {
            const result = yield generateDocs(msg.nodeId, msg.options);
            const doc = yield resolveLiveNode(result.docId);
            if (doc && doc.type === "FRAME") {
              figma.currentPage.selection = [doc];
              figma.viewport.scrollAndZoomIntoView([doc]);
            }
            figma.ui.postMessage(__spreadValues({ type: "done" }, result));
          } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            figma.notify(`Error: ${message}`, { error: true });
            figma.ui.postMessage({ type: "error", message });
          }
        }
        if (msg.type === "reveal") {
          const doc = yield resolveLiveNode(msg.docId);
          if (doc && doc.type === "FRAME") {
            figma.currentPage.selection = [doc];
            figma.viewport.scrollAndZoomIntoView([doc]);
          }
        }
        if (msg.type === "close") {
          figma.closePlugin();
        }
      });
      figma.on("selectionchange", () => __async(exports, null, function* () {
        const info = yield getSelectionInfo();
        figma.ui.postMessage(info ? { type: "context", info } : { type: "no-selection" });
      }));
    }
  });
  require_code();
})();
