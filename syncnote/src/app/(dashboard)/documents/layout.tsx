import DocumentsHeader from '@/components/Navigations/headers/DocumentsHeader';

const DocumentsLayout = ({ children }: { children: React.ReactNode }) => {

  return (
    <div className='  bg-primary/3'>
      <DocumentsHeader />
      {children}
    </div>
  );
}

export default DocumentsLayout;
