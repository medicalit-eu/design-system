"""Pair corrections shared by NG-SOS Sans / Signal 0.911 and Compact 0.921."""

from fontTools.ttLib.tables import otTables as ot
from fontTools.ttLib.tables.otBase import ValueRecord


def adjust(font):
    k, nums = font["GPOS"].table.LookupList.Lookup
    # Replace the overly tight period + one pair for proportional digits.
    if font.getBestCmap()[49] == "one":
        table = nums.SubTable[0]
        pairs = table.PairSet[table.Coverage.glyphs.index("period")].PairValueRecord
        next(p for p in pairs if p.SecondGlyph == "one").Value1.XAdvance = -40
    # Override the Tr class pair only when r has a caron.
    table = k.SubTable[0]
    group = table.PairSet[table.Coverage.glyphs.index("T")]
    if any(p.SecondGlyph == "rcaron" for p in group.PairValueRecord):
        raise ValueError("T + rcaron already has an explicit kerning pair")
    pair = ot.PairValueRecord()
    pair.SecondGlyph = "rcaron"
    pair.Value1 = ValueRecord()
    pair.Value1.XAdvance = 72
    pair.Value2 = None
    group.PairValueRecord.append(pair)
    group.PairValueRecord.sort(key=lambda p: font.getGlyphID(p.SecondGlyph))
    group.PairValueCount = len(group.PairValueRecord)
    return font
