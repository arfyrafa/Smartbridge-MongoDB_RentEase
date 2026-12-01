import { Pagination as BsPagination } from 'react-bootstrap';

const Pagination = ({ page, totalPages, onPageChange }) => {
  if (!totalPages || totalPages <= 1) return null;

  const pages = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);

  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }

  return (
    <div className="d-flex justify-content-center mt-4">
      <BsPagination className="mb-0">
        <BsPagination.Prev
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        />
        {start > 1 && (
          <>
            <BsPagination.Item onClick={() => onPageChange(1)}>1</BsPagination.Item>
            {start > 2 && <BsPagination.Ellipsis disabled />}
          </>
        )}
        {pages.map((p) => (
          <BsPagination.Item
            key={p}
            active={p === page}
            onClick={() => onPageChange(p)}
          >
            {p}
          </BsPagination.Item>
        ))}
        {end < totalPages && (
          <>
            {end < totalPages - 1 && <BsPagination.Ellipsis disabled />}
            <BsPagination.Item onClick={() => onPageChange(totalPages)}>
              {totalPages}
            </BsPagination.Item>
          </>
        )}
        <BsPagination.Next
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        />
      </BsPagination>
    </div>
  );
};

export default Pagination;
