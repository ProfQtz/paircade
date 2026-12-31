// The short name still identifies the game and existing backups.
export const productName = 'Paircade';
export const publisherName = 'SirQuiz';
export const byline = 'by ' + publisherName;
export const brandName = productName + ' ' + byline;
export const brandFilePrefix = brandName.replaceAll(' ', '-') + '-';
export const publisher = { '@type': 'Organization', name: publisherName } as const;
export const pageTitle = (subject: string) => subject + ' | ' + brandName;
