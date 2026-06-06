import * as pdfjs from 'pdfjs-dist';

// Set worker path - in a real app this would be a URL to a CDN or a local worker file
// For this environment, we attempt to use the bundled worker if possible or rely on the main thread if allowed
pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

export async function extractTextFromPDF(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
  let fullText = '';

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items
      .filter((item: any) => 'str' in item)
      .map((item: any) => item.str);
    fullText += strings.join(' ') + '\n';
  }

  return fullText;
}
