
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Download, Copy, PlusCircle, Trash2, BarChart2, Check, ChevronsUpDown, AlertTriangle, Info, Loader2 } from 'lucide-react';
import type { Dictionary } from '@/lib/types';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandDialog } from '@/components/ui/command';
import { cn } from '@/lib/utils';
import { type OverlapOutput, calculateAllOverlaps, type RawFund, type PairwiseResult } from '@/lib/overlap-calculator';
import { useFundData } from '@/hooks/use-fund-data';

type MutualFundOverlapCalculatorProps = {
  dictionary: Dictionary['mutual_fund_overlap_calculator'];
}

export function MutualFundOverlapCalculator({ dictionary }: MutualFundOverlapCalculatorProps) {
  const { allFunds, isLoading: isDataLoading, error } = useFundData();
  const [selectedFunds, setSelectedFunds] = useState<RawFund[]>([]);
  const [overlapResult, setOverlapResult] = useState<OverlapOutput | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  useEffect(() => {
    if (allFunds.length > 0 && selectedFunds.length === 0) {
      const uniqueFunds = Array.from(new Map(allFunds.map(fund => [fund.fund_name, fund])).values());
      setSelectedFunds(uniqueFunds.slice(0, 2));
    }
  }, [allFunds, selectedFunds.length]);
  

  useEffect(() => {
    if (selectedFunds.length < 2) {
      setOverlapResult(null);
      return;
    }
    
    setIsCalculating(true);
    const timer = setTimeout(() => {
      const result = calculateAllOverlaps(selectedFunds);
      setOverlapResult(result);
      setIsCalculating(false);
    }, 50);

    return () => clearTimeout(timer);
  }, [selectedFunds]);

  const exportCSV = (pair: PairwiseResult) => {
    if (!pair) return;
    const headers = ["Stock Name", `Weight in ${pair.fund_a}`, `Weight in ${pair.fund_b}`, "Min. Weight"];
    const rows = pair.common_holdings.map(r => 
        [`"${r.company.replace(/"/g, '""')}"`, r.weight_a.toFixed(2), r.weight_b.toFixed(2), r.min_weight.toFixed(4)].join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fund_overlap_${pair.fund_a}_vs_${pair.fund_b}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const copySummary = async (pair: PairwiseResult) => {
    if (!pair) return;
    let text = `Mutual Fund Overlap Summary: ${pair.fund_a} vs ${pair.fund_b}\n`;
    text += `Weighted Overlap: ${pair.weighted_overlap.toFixed(2)}%\n\n`;
    text += `Top 5 Overlapping Stocks:\n`;
    pair.common_holdings.slice(0, 5).forEach(s => {
      text += `- ${s.company}: ${s.min_weight.toFixed(2)}%\n`;
    });
    try {
        await navigator.clipboard.writeText(text);
        alert("Summary copied to clipboard!");
    } catch(err) {
        console.error("Failed to copy summary: ", err);
    }
  };

  const addFund = () => {
    if (selectedFunds.length >= 5 || allFunds.length === 0) return;
  
    const allUniqueFundNames = Array.from(new Map(allFunds.map(f => [f.fund_name, f])).keys());
    const selectedFundNames = new Set(selectedFunds.map(f => f.fund_name));
    
    const nextAvailableFundName = allUniqueFundNames.find(name => !selectedFundNames.has(name));
    
    if (nextAvailableFundName) {
      const fundToAdd = allFunds.find(f => f.fund_name === nextAvailableFundName);
      if (fundToAdd) {
        setSelectedFunds(prev => [...prev, fundToAdd]);
      }
    }
  };
  

  const removeFund = (indexToRemove: number) => {
    setSelectedFunds(prev => prev.filter((_, index) => index !== indexToRemove));
  };
  
  const updateFundSelection = (indexToUpdate: number, newFundName: string) => {
    const newFundData = allFunds.find(f => f.fund_name === newFundName);
    if (!newFundData) return;
    
    if (selectedFunds.some((f, idx) => f.fund_name === newFundName && idx !== indexToUpdate)) {
        alert("This fund is already selected. Please choose a different one.");
        return;
    }

    setSelectedFunds(prev => prev.map((f, idx) => 
      idx === indexToUpdate ? newFundData : f
    ));
  };

  const getOverlapLevel = (overlap: number) => {
    if (overlap > 50) return { label: 'Very High', color: 'text-destructive' };
    if (overlap > 30) return { label: 'High', color: 'text-orange-500' };
    if (overlap > 15) return { label: 'Moderate', color: 'text-yellow-500' };
    return { label: 'Low', color: 'text-green-500' };
  };

  if (isDataLoading) {
    return <div className="text-center py-12"><Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" /></div>;
  }

  if (error) {
    return <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Error Loading Fund Data</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
  }
  
  const applyPopularPair = (pairKeywords: [string, string]) => {
    const uniqueFunds = Array.from(new Map(allFunds.map((f) => [f.fund_name, f])).values());
    const findMatch = (kw: string, excludeName?: string) =>
      uniqueFunds.find((f) => f.fund_name !== excludeName && f.fund_name.toLowerCase().includes(kw.toLowerCase()));
    const f1 = findMatch(pairKeywords[0]) || uniqueFunds[0];
    const f2 = findMatch(pairKeywords[1], f1?.fund_name) || uniqueFunds.find((f) => f.fund_name !== f1?.fund_name);
    if (f1 && f2) {
      setSelectedFunds([f1, f2]);
    }
  };

  return (
    <div className="space-y-6">
      {allFunds.length >= 2 && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/30 p-3">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mr-1">
            Popular Indian Pairs:
          </span>
          <Button type="button" variant="outline" size="sm" onClick={() => applyPopularPair(['parag parikh', 'hdfc'])}>
            Flexi Cap Pair (PPFAS vs HDFC)
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => applyPopularPair(['nifty 50', 'bluechip'])}>
            Index vs Large Cap (Nifty 50 vs Bluechip)
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => applyPopularPair(['midcap', 'small'])}>
            Mid Cap vs Small Cap
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => applyPopularPair(['elss', 'flexi'])}>
            ELSS Tax Saver vs Flexi Cap
          </Button>
        </div>
      )}
       {selectedFunds.length === 0 && (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
            <p className="mb-4 text-muted-foreground">Select up to 5 funds to compare their holdings.</p>
        </div>
      )}

      {selectedFunds.length > 0 && 
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {selectedFunds.map((fund, index) => (
            <Card key={`${fund.fund_name}-${index}`} className="overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between bg-muted/50 p-4">
                <FundSelector
                  allFunds={allFunds}
                  selectedFund={fund}
                  onSelect={(newFundName) => updateFundSelection(index, newFundName)}
                />
                <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground" onClick={() => removeFund(index)} disabled={selectedFunds.length < 1}>
                  <Trash2 className="h-4 w-4"/>
                </Button>
              </CardHeader>
              <CardContent className="p-4 text-sm text-muted-foreground">
                {(fund.constituents?.length ?? 0) > 0 ? `${fund.constituents?.length ?? 0} holdings loaded.` : 'No holdings data found.'}
                {overlapResult?.per_fund[fund.fund_name] && (
                    <div className="flex items-center text-xs mt-2">
                      <Info className="h-3 w-3 mr-1.5" />
                      Coverage: {overlapResult.per_fund[fund.fund_name].coverage_pct.toFixed(2)}%
                    </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      }

      <div className="flex flex-wrap items-center justify-start gap-4">
        <Button variant="outline" onClick={addFund} disabled={selectedFunds.length >= 5 || isCalculating || allFunds.length === 0}>
          <PlusCircle className="mr-2 h-4 w-4" /> {dictionary.tool.add_fund}
        </Button>
         {selectedFunds.length > 0 && selectedFunds.length < 2 && (
            <p className="text-sm text-muted-foreground">Please add at least one more fund to see the overlap.</p>
         )}
      </div>
      
      {isCalculating && <div className="text-center py-12"><Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" /></div>}

      {!isCalculating && overlapResult && overlapResult.pairs.length > 0 ? (
        <div className="space-y-8 animate-in fade-in-50">
          {overlapResult.pairs.map((pair, index) => (
            <Card key={index} className="shadow-md">
              <CardHeader>
                <CardTitle>{pair.fund_a} vs {pair.fund_b}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {pair.status === 'partial_coverage' && (
                    <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>Partial Data Coverage</AlertTitle>
                        <AlertDescription>
                          One or both funds have data coverage below 80% (Fund A: {pair.coverage_a.toFixed(2)}%, Fund B: {pair.coverage_b.toFixed(2)}%). The calculated overlap may be an underestimation.
                        </AlertDescription>
                    </Alert>
                )}

                <Alert variant="default" className="text-center p-6">
                    <BarChart2 className="h-6 w-6 mx-auto mb-2 text-primary"/>
                    <AlertTitle className="text-base font-semibold mb-1">{dictionary.results.weighted_overlap_title}</AlertTitle>
                    <AlertDescription className="text-3xl font-bold">
                        <span className={getOverlapLevel(pair.weighted_overlap).color}>
                            {pair.weighted_overlap.toFixed(2)}% ({getOverlapLevel(pair.weighted_overlap).label})
                        </span>
                    </AlertDescription>
                </Alert>
                
                <Card>
                    <CardHeader>
                        <CardTitle>{dictionary.results.top_stocks_title}</CardTitle>
                        <CardDescription>Showing top 10 common stocks by overlap weight for this pair.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader><TableRow>
                                <TableHead>{dictionary.results.stock_header}</TableHead>
                                <TableHead className="text-right truncate max-w-[150px]">{pair.fund_a}</TableHead>
                                <TableHead className="text-right truncate max-w-[150px]">{pair.fund_b}</TableHead>
                                <TableHead className="text-right font-bold">{dictionary.results.min_weight_header}</TableHead>
                            </TableRow></TableHeader>
                            <TableBody>
                                {pair.common_holdings.slice(0,10).map((stock, idx) => (
                                    <TableRow key={`${stock.company}-${idx}`}>
                                        <TableCell className="font-medium">{stock.company}</TableCell>
                                        <TableCell className="text-right">{stock.weight_a > 0 ? `${stock.weight_a.toFixed(2)}%` : '-'}</TableCell>
                                        <TableCell className="text-right">{stock.weight_b > 0 ? `${stock.weight_b.toFixed(2)}%` : '-'}</TableCell>
                                        <TableCell className="text-right font-bold">{stock.min_weight.toFixed(2)}%</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

              <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
                  <Button variant="outline" onClick={() => exportCSV(pair)}><Download className="mr-2 h-4 w-4"/>{dictionary.tool.export_csv}</Button>
                  <Button variant="outline" onClick={() => copySummary(pair)}><Copy className="mr-2 h-4 w-4"/>{dictionary.tool.copy_summary}</Button>
              </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        !isCalculating && selectedFunds.length >= 2 && <Alert>
          <AlertTitle>Not Enough Data</AlertTitle>
          <AlertDescription>
            Could not calculate overlap. Please ensure the selected funds have valid holdings data.
          </AlertDescription>
        </Alert>
       )}
    </div>
  );
}

const FUNDS_TO_SHOW_INITIAL = 100;

function FundSelector({ allFunds, selectedFund, onSelect }: { allFunds: RawFund[], selectedFund: RawFund | null, onSelect: (fundName: string) => void }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(FUNDS_TO_SHOW_INITIAL);

  const uniqueFunds = useMemo(() => Array.from(new Map(allFunds.map(fund => [fund.fund_name, fund])).values()), [allFunds]);

  const filteredFunds = useMemo(() => {
    if (!search) {
      return uniqueFunds.slice(0, visibleCount);
    }
    return uniqueFunds.filter(fund =>
      fund.fund_name.toLowerCase().includes(search.toLowerCase())
    );
  }, [uniqueFunds, search, visibleCount]);

  useEffect(() => {
    if (!open) {
      setSearch("");
      setVisibleCount(FUNDS_TO_SHOW_INITIAL);
    }
  }, [open]);

  return (
    <>
      <Button
        variant="outline"
        role="combobox"
        aria-expanded={open}
        className="w-full sm:w-[300px] justify-between"
        onClick={() => setOpen(true)}
      >
        <span className="truncate">{selectedFund ? selectedFund.fund_name : 'Select a fund...'}</span>
        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command shouldFilter={false}>
          <CommandInput 
            placeholder="Search for a fund..."
            value={search}
            onValueChange={setSearch}
          />
          <CommandList>
            <CommandEmpty>No fund found.</CommandEmpty>
            <CommandGroup>
              {filteredFunds.map((fund, index) => (
                <CommandItem
                  key={`${fund.fund_name}-${index}`}
                  value={fund.fund_name}
                  onSelect={(currentValue) => {
                    const selected = uniqueFunds.find(f => f.fund_name.toLowerCase() === currentValue.toLowerCase());
                    if (selected) {
                      onSelect(selected.fund_name);
                    }
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      selectedFund?.fund_name === fund.fund_name ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {fund.fund_name}
                </CommandItem>
              ))}
            </CommandGroup>
            {!search && visibleCount < uniqueFunds.length && (
              <CommandItem
                onSelect={() => setVisibleCount(prev => prev + 100)}
                className="justify-center text-center text-primary"
              >
                Show More
              </CommandItem>
            )}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
