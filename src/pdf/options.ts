import { PdfSettings, getPageDimensions } from '../config/settings';
import { PDFOptions } from 'puppeteer';

export function getPdfOptions(settings: PdfSettings): PDFOptions {
    const dimensions = getPageDimensions(settings.pageSize);

    return {
        format: settings.pageSize as 'A4' | 'Letter' | 'Legal' | 'A3' | 'A5',
        margin: {
            top: settings.marginTop,
            bottom: settings.marginBottom,
            left: settings.marginLeft,
            right: settings.marginRight,
        },
        printBackground: true,
        displayHeaderFooter: settings.displayHeaderFooter,
        headerTemplate: settings.headerTemplate || '<span></span>',
        footerTemplate: settings.footerTemplate || '<span></span>',
    };
}
