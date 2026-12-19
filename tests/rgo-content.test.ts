import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const rootDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const goods = ["cassava", "sweetpotato", "taro"] as const;
const locales = [
  "english",
  "braz_por",
  "french",
  "german",
  "japanese",
  "korean",
  "polish",
  "russian",
  "simp_chinese",
  "spanish",
  "turkish",
] as const;

async function readGameText(...segments: string[]): Promise<string> {
  const contents = await readFile(path.join(rootDirectory, ...segments), "utf8");
  return contents.replace(/^\uFEFF/u, "");
}

test("tuber goods have complete commodity, demand, modifier, and icon definitions", async () => {
  const [goodsText, demandsText, colorsText, typesText, iconsText] =
    await Promise.all([
      readGameText("in_game", "common", "goods", "just_tubers_goods.txt"),
      readGameText(
        "in_game",
        "common",
        "goods_demand",
        "just_tubers_pop_demands.txt",
      ),
      readGameText(
        "main_menu",
        "common",
        "named_colors",
        "just_tubers_colors.txt",
      ),
      readGameText(
        "main_menu",
        "common",
        "modifier_type_definitions",
        "just_tubers_modifier_types.txt",
      ),
      readGameText(
        "main_menu",
        "common",
        "modifier_icons",
        "just_tubers_modifier_icons.txt",
      ),
    ]);

  for (const good of goods) {
    const definition = goodsText.match(
      new RegExp(`(?:^|\\n)${good} = \\{([^}]+)\\}`, "u"),
    )?.[1];
    assert.ok(definition, `Missing commodity definition for ${good}`);
    assert.match(definition, /method = farming/u);
    assert.match(definition, /category = raw_material/u);
    assert.match(definition, /food = 8/u);
    assert.match(definition, /default_market_price = 1/u);
    assert.match(demandsText, new RegExp(`\\b${good} = 1\\b`, "u"));
    assert.match(colorsText, new RegExp(`\\bgoods_${good} = rgb \\{`, "u"));

    const modifierIds = [
      `can_extract_${good}`,
      `ban_exports_of_${good}`,
      `ban_imports_of_${good}`,
      `local_${good}_output_modifier`,
      `global_${good}_output_modifier`,
      `global_${good}_pop_demand`,
      `${good}_impacts_inflation`,
      `${good}_used_for_minting`,
      `local_${good}_establishment_speed`,
      `global_${good}_establishment_speed`,
    ];
    for (const modifierId of modifierIds) {
      assert.match(
        typesText,
        new RegExp(`(?:^|\\n)${modifierId} = \\{`, "u"),
        `Missing modifier type ${modifierId}`,
      );
      assert.match(
        iconsText,
        new RegExp(`(?:^|\\n)${modifierId} = \\{`, "u"),
        `Missing modifier icon ${modifierId}`,
      );
    }

    for (const icon of [
      `${good}_positive.dds`,
      `${good}_negative.dds`,
      `${good}_impacts_inflation.dds`,
      `global_${good}_pop_demand.dds`,
    ]) {
      await access(
        path.join(
          rootDirectory,
          "main_menu",
          "gfx",
          "interface",
          "icons",
          "modifier_types",
          icon,
        ),
      );
    }

    for (const locale of locales) {
      const localization = await readGameText(
        "main_menu",
        "localization",
        locale,
        `just_tubers_l_${locale}.yml`,
      );
      assert.match(localization, new RegExp(`^l_${locale}:`, "u"));
      assert.match(localization, new RegExp(`^ ${good}:`, "mu"));
      assert.match(localization, new RegExp(`^ ${good}_desc:`, "mu"));
    }
  }
});
