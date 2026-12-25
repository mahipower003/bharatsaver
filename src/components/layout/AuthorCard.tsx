
'use client';

import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Twitter, Linkedin, UserSquare, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import type { Dictionary } from '@/lib/types';
import { usePathname } from 'next/navigation';

type AuthorCardProps = {
  dictionary: Dictionary['author_card'];
}

export function AuthorCard({ dictionary }: AuthorCardProps) {
  const pathname = usePathname();
  const lang = pathname.split('/')[1];
  
  return (
    <aside className="bs-author-box" aria-labelledby="author-name">
        <Image 
            src="/images/Mahesh_Chaube.png" 
            alt="Photo of Mahesh Chaube" 
            width={96} 
            height={96} 
            className="bs-author-photo" 
        />
        <div className="bs-author-info">
            <h4 id="author-name" className="text-xl font-bold">{dictionary.name}</h4>
            <p className="bs-author-bio mt-2 text-muted-foreground">
                {dictionary.bio}
            </p>
            <div className="bs-review text-xs text-muted-foreground mt-2" dangerouslySetInnerHTML={{ __html: dictionary.review_text }} />
            <div className="bs-author-links mt-4 flex flex-wrap items-center gap-6 text-sm">
                <a href="https://www.linkedin.com/in/mahi003/" rel="noopener" target="_blank" className="flex items-center gap-2 hover:text-primary transition-colors">
                    <Linkedin className="h-5 w-5"/>
                    LinkedIn
                </a>
                 <Link href={`/${lang}/author/mahesh-chaube`} className="flex items-center gap-2 hover:text-primary transition-colors">
                    <UserSquare className="h-5 w-5" />
                    {dictionary.author_page_link}
                </Link>
                <Link href={`/${lang}/editorial-policy`} className="flex items-center gap-2 hover:text-primary transition-colors">
                    <ShieldCheck className="h-5 w-5 text-emerald-600" />
                    Editorial &amp; Verification Policy
                </Link>
            </div>
        </div>
    </aside>
  );
}
