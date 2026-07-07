/**
 * Standard API Responses matching FastAPI implementation
 */

export const success_response = (data = null, message = "Success", statusCode = 200, meta = null) => {
  const response = {
    success: true,
    message,
    data,
  };

  if (meta) {
    response.meta = meta;
  }

  return { statusCode, content: response };
};

export const error_response = (message = "An error occurred", statusCode = 400, errorCode = "ERROR", errors = null) => {
  const response = {
    success: false,
    message,
    error_code: errorCode,
  };

  if (errors) {
    response.errors = errors;
  }

  return { statusCode, content: response };
};

export const paginated_response = (data, total, page, per_page, message = "Data fetched successfully") => {
  const totalPages = Math.ceil(total / per_page);

  return success_response(
    data,
    message,
    200,
    {
      total,
      page,
      per_page,
      total_pages: totalPages,
      has_next: page < totalPages,
      has_prev: page > 1,
    }
  );
};
