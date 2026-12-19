# Tuber RGO implementation baseline

The initial game-content layer registers cassava, sweet potato, and taro as
farming raw materials. Each uses the vanilla potato baseline for food output,
market price, and population demand. The goods are added to the special
population-demand pool, and each has the standard extraction, trade, output,
demand, inflation, minting, and establishment modifier definitions used by
Just Fruits.

The crop-origin tags follow the project's design: cassava and sweet potato
are marked as New World goods; taro is marked as an Old World, Asian-origin
good. Vanilla `fruit` and `potato` remain unchanged.

This implementation intentionally does not assign any locations. The existing
location review is provisional and incomplete, so location potential rules,
age-specific demand curves, and discovery-event triggers are also deferred
until the relevant historical and balance decisions are reviewed. The goods
are therefore registered and ready for those later integrations, but this
change does not establish a starting tuber RGO anywhere on the map.
