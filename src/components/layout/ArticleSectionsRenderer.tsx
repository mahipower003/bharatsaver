import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, BookOpen, CheckCircle, ExternalLink } from 'lucide-react';
import type { Locale } from '@/lib/i18n-config';
import { YesBankPopClubBanner } from '@/components/campaigns/YesBankPopClubBanner';

export type ArticleBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'table'; headers: string[]; rows: string[][]; caption?: string }
  | { type: 'alert'; title: string; text: string }
  | { type: 'example'; title: string; points?: string[]; text?: string };

export type ArticleSection = {
  id: string;
  title: string;
  blocks: ArticleBlock[];
};

export type OfficialSource = {
  label?: string;
  name?: string;
  url: string;
};

export function ArticleSectionsRenderer({
  sections,
  sources,
  lang,
}: {
  sections?: ArticleSection[];
  sources?: OfficialSource[];
  lang: Locale;
}) {
  if (!sections?.length) return null;

  const earlyBannerIndex = sections.length >= 4 ? Math.max(1, Math.floor(sections.length * 0.25)) : -1;
  const midBannerIndex = sections.length >= 6 ? Math.floor(sections.length * 0.5) : -1;

  return (
    <div className="mt-10 space-y-8 print-hide">
      {sections.map((section, sectionIdx) => (
        <div key={section.id} className="space-y-8">
        <Card id={section.id} className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl font-bold">
              <BookOpen className="h-5 w-5 text-primary shrink-0" />
              <h2>{section.title}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {section.blocks.map((block, idx) => {
              switch (block.type) {
                case 'paragraph':
                  return (
                    <div
                      key={idx}
                      className="text-sm sm:text-base text-muted-foreground leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: block.text.replace(/{lang}/g, lang) }}
                    />
                  );
                case 'h3':
                  return (
                    <h3 key={idx} className="text-base sm:text-lg font-semibold text-foreground pt-2">
                      {block.text}
                    </h3>
                  );
                case 'list':
                  return (
                    <ul key={idx} className="list-disc pl-5 space-y-2 text-sm sm:text-base text-muted-foreground">
                      {block.items.map((item, liIdx) => (
                        <li
                          key={liIdx}
                          className="leading-relaxed"
                          dangerouslySetInnerHTML={{ __html: item.replace(/{lang}/g, lang) }}
                        />
                      ))}
                    </ul>
                  );
                case 'table':
                  return (
                    <div key={idx} className="overflow-x-auto rounded-lg border my-2">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/40">
                            {block.headers.map((h) => (
                              <TableHead key={h} className="font-semibold whitespace-nowrap">
                                {h}
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {block.rows.map((row, rIdx) => (
                            <TableRow key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <TableCell
                                  key={cIdx}
                                  className={cIdx === 0 ? 'font-medium' : ''}
                                  dangerouslySetInnerHTML={{ __html: cell.replace(/{lang}/g, lang) }}
                                />
                              ))}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      {block.caption && (
                        <p className="text-xs text-muted-foreground px-4 py-2 border-t bg-muted/20">
                          {block.caption}
                        </p>
                      )}
                    </div>
                  );
                case 'alert':
                  return (
                    <Alert key={idx} className="my-2">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertTitle>{block.title}</AlertTitle>
                      <AlertDescription
                        dangerouslySetInnerHTML={{ __html: block.text.replace(/{lang}/g, lang) }}
                      />
                    </Alert>
                  );
                case 'example':
                  return (
                    <div key={idx} className="rounded-xl border bg-muted/30 p-4 space-y-2">
                      <p className="font-semibold text-sm sm:text-base flex items-center gap-2 text-foreground">
                        <CheckCircle className="h-4 w-4 text-primary shrink-0" />
                        {block.title}
                      </p>
                      {block.points && block.points.length > 0 && (
                        <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                          {block.points.map((pt, pIdx) => (
                            <li key={pIdx} dangerouslySetInnerHTML={{ __html: pt.replace(/{lang}/g, lang) }} />
                          ))}
                        </ul>
                      )}
                      {block.text && (
                        <p
                          className="text-sm text-muted-foreground leading-relaxed"
                          dangerouslySetInnerHTML={{ __html: block.text.replace(/{lang}/g, lang) }}
                        />
                      )}
                    </div>
                  );
                default:
                  return null;
              }
            })}
          </CardContent>
        </Card>
        {earlyBannerIndex > 0 && sectionIdx === earlyBannerIndex && (
          <YesBankPopClubBanner layout="compact" slotId="article_25_percent" />
        )}
        </div>
      ))}

      {sources && sources.length > 0 && (
        <Card className="bg-muted/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Official References &amp; Regulatory Sources</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-wrap gap-3 text-xs sm:text-sm">
              {sources.map((src) => (
                <li key={src.url}>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    {src.label || src.name || src.url}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
