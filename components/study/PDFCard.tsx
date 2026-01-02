import { useState } from "react";
import { Download, Eye, FileText, Lock, Unlock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface PDFCardProps {
  id: string;
  title: string;
  topic: string;
  fileSize: number;
  pageCount: number;
  isPremium: boolean;
  hasAccess: boolean;
  isDownloaded?: boolean;
  onPreview: () => void;
  onDownload: () => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

export function PDFCard({
  id,
  title,
  topic,
  fileSize,
  pageCount,
  isPremium,
  hasAccess,
  isDownloaded,
  onPreview,
  onDownload,
}: PDFCardProps) {
  const canDownload = hasAccess || !isPremium;
  const [showPreview, setShowPreview] = useState(false);

  const handlePreviewClick = () => {
    setShowPreview(true);
    onPreview();
  };

  const handleDownloadClick = () => {
    if (canDownload) {
      // Generate a sample PDF content and trigger download
      const pdfContent = generateSamplePDF(title, topic, pageCount, hasAccess);
      downloadPDF(pdfContent, `${title.replace(/\s+/g, '_')}.txt`);
      onDownload();
    } else {
      onDownload(); // This will show the upgrade toast
    }
  };

  return (
    <>
      <Card className={cn(
        "relative overflow-hidden transition-all duration-300 hover:shadow-lg",
        !canDownload && "opacity-80"
      )}>
        {/* App Logo Watermark */}
        <div className="absolute top-2 right-2 text-xs font-semibold text-primary/60">
          Alok's AI
        </div>

        <CardHeader className="pb-3">
          <div className="flex items-start gap-3">
            <div className={cn(
              "p-2.5 rounded-lg",
              canDownload ? "bg-primary/10" : "bg-muted"
            )}>
              <FileText className={cn(
                "h-6 w-6",
                canDownload ? "text-primary" : "text-muted-foreground"
              )} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm line-clamp-2">{title}</h3>
              <p className="text-xs text-muted-foreground mt-1">{topic}</p>
            </div>
            {isPremium ? (
              canDownload ? (
                <Badge variant="secondary" className="bg-green-500/10 text-green-600 shrink-0">
                  <Unlock className="h-3 w-3 mr-1" />
                  Unlocked
                </Badge>
              ) : (
                <Badge variant="secondary" className="bg-amber-500/10 text-amber-600 shrink-0">
                  <Lock className="h-3 w-3 mr-1" />
                  Premium
                </Badge>
              )
            ) : (
              <Badge variant="secondary" className="bg-blue-500/10 text-blue-600 shrink-0">
                Free
              </Badge>
            )}
          </div>
        </CardHeader>

        <CardContent className="pb-3">
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <FileText className="h-3.5 w-3.5" />
              {pageCount} pages
            </span>
            <span>{formatFileSize(fileSize)}</span>
            {isDownloaded && (
              <Badge variant="outline" className="text-xs py-0">
                Downloaded
              </Badge>
            )}
          </div>
        </CardContent>

        <CardFooter className="pt-0 gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={handlePreviewClick}
          >
            <Eye className="h-4 w-4 mr-1.5" />
            Preview
          </Button>
          <Button
            size="sm"
            className="flex-1"
            disabled={!canDownload && isPremium}
            onClick={handleDownloadClick}
          >
            {canDownload ? (
              <>
                <Download className="h-4 w-4 mr-1.5" />
                Download
              </>
            ) : (
              <>
                <Lock className="h-4 w-4 mr-1.5" />
                Upgrade
              </>
            )}
          </Button>
        </CardFooter>

        {/* Footer Watermark */}
        <div className="text-center py-2 text-[10px] text-muted-foreground border-t bg-muted/30">
          © Alok's AI Dashboard – For learning purpose only
        </div>
      </Card>

      {/* Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              {title}
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-auto">
            {/* PDF Preview Content */}
            <div className="bg-white text-black p-8 rounded-lg min-h-[400px]">
              {/* Header */}
              <div className="text-center mb-6 pb-4 border-b-2 border-primary">
                <div className="text-primary font-bold text-lg mb-1">Alok's AI Dashboard</div>
                <h1 className="text-2xl font-bold">{title}</h1>
                <p className="text-gray-600">{topic}</p>
              </div>

              {/* Sample Content */}
              <div className="space-y-4">
                <h2 className="text-xl font-semibold">Introduction</h2>
                <p className="text-gray-700 leading-relaxed">
                  This comprehensive guide covers all the essential topics for {topic}. 
                  Whether you're a beginner or looking to refresh your knowledge, this 
                  material will help you master the subject.
                </p>

                <h2 className="text-xl font-semibold mt-6">Key Topics Covered</h2>
                <ul className="list-disc list-inside space-y-2 text-gray-700">
                  <li>Fundamental concepts and principles</li>
                  <li>Practical applications and examples</li>
                  <li>Common interview questions</li>
                  <li>Best practices and tips</li>
                  <li>Practice exercises with solutions</li>
                </ul>

                {!hasAccess && isPremium && (
                  <div className="mt-8 p-4 bg-amber-50 border border-amber-200 rounded-lg text-center">
                    <Lock className="h-8 w-8 text-amber-600 mx-auto mb-2" />
                    <p className="text-amber-800 font-medium">Preview Limited</p>
                    <p className="text-sm text-amber-700">
                      You're viewing the first 2 pages. Upgrade to access all {pageCount} pages.
                    </p>
                  </div>
                )}

                {(hasAccess || !isPremium) && (
                  <>
                    <h2 className="text-xl font-semibold mt-6">Chapter 1: Getting Started</h2>
                    <p className="text-gray-700 leading-relaxed">
                      Before diving into the advanced topics, let's establish a solid foundation. 
                      Understanding the basics is crucial for mastering more complex concepts later.
                    </p>
                    <p className="text-gray-700 leading-relaxed">
                      This chapter will walk you through the essential prerequisites and help you 
                      set up your learning environment for maximum productivity.
                    </p>
                  </>
                )}
              </div>

              {/* Footer */}
              <div className="mt-8 pt-4 border-t text-center text-sm text-gray-500">
                © Alok's AI Dashboard – For learning purpose only
                <br />
                Page 1 of {hasAccess || !isPremium ? pageCount : "2 (Preview)"}
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={() => setShowPreview(false)}>
              Close
            </Button>
            {(hasAccess || !isPremium) && (
              <Button onClick={handleDownloadClick}>
                <Download className="h-4 w-4 mr-2" />
                Download Full PDF
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

// Generate sample PDF content
function generateSamplePDF(title: string, topic: string, pageCount: number, hasFullAccess: boolean): string {
  const header = `
================================================================================
                           ALOK'S AI DASHBOARD
================================================================================
                              ${title}
                           ${topic}
================================================================================

`;

  const content = `
INTRODUCTION
------------
This comprehensive guide covers all the essential topics for ${topic}. 
Whether you're a beginner or looking to refresh your knowledge, this 
material will help you master the subject.

KEY TOPICS COVERED
------------------
• Fundamental concepts and principles
• Practical applications and examples
• Common interview questions
• Best practices and tips
• Practice exercises with solutions

CHAPTER 1: GETTING STARTED
--------------------------
Before diving into the advanced topics, let's establish a solid foundation. 
Understanding the basics is crucial for mastering more complex concepts later.

This chapter will walk you through the essential prerequisites and help you 
set up your learning environment for maximum productivity.

CHAPTER 2: CORE CONCEPTS
------------------------
In this chapter, we explore the fundamental building blocks that form the 
foundation of ${topic}. Each concept is explained with clear examples 
and practical applications.

CHAPTER 3: PRACTICE QUESTIONS
-----------------------------
Test your understanding with these carefully curated questions:

Q1: What are the key principles of ${topic}?
Q2: How do you apply these concepts in real-world scenarios?
Q3: What are common mistakes to avoid?
Q4: How can you optimize your approach?
Q5: What are the best practices recommended by experts?

`;

  const footer = `
================================================================================
                    © Alok's AI Dashboard – For learning purpose only
                              Total Pages: ${pageCount}
================================================================================
`;

  return header + content + footer;
}

// Trigger file download
function downloadPDF(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
