export function extractErrorMessage(error: any): string {
  try {
    if (
      error?.networkError?.result?.error &&
      Array.isArray(error.networkError.result.error)
    ) {
      const networkErrors = error.networkError.result.error;
      if (networkErrors.length > 0 && networkErrors[0].message) {
        const message = networkErrors[0].message;
        const statusCodeMatch = message.match(/^\d+\s*-\s*(.+)$/);
        if (statusCodeMatch) {
          try {
            const nestedError = JSON.parse(statusCodeMatch[1].trim());
            if (
              nestedError.errors &&
              Array.isArray(nestedError.errors) &&
              nestedError.errors.length > 0
            ) {
              const innerError = nestedError.errors[0];
              if (innerError.message) return innerError.message;
            }
          } catch {}
        }
        return message;
      }
    }

    if (
      error?.cause?.result?.errors &&
      Array.isArray(error.cause.result.errors)
    ) {
      const causeErrors = error.cause.result.errors;
      if (causeErrors.length > 0 && causeErrors[0].message) {
        const message = causeErrors[0].message;
        const statusCodeMatch = message.match(/^\d+\s*-\s*(.+)$/);
        if (statusCodeMatch) {
          try {
            const nestedError = JSON.parse(statusCodeMatch[1].trim());
            if (
              nestedError.errors &&
              Array.isArray(nestedError.errors) &&
              nestedError.errors.length > 0
            ) {
              const innerError = nestedError.errors[0];
              if (innerError.message) return innerError.message;
            }
          } catch {}
        }
        return message;
      }
    }

    if (
      error?.errors &&
      Array.isArray(error.errors) &&
      error.errors.length > 0
    ) {
      const firstError = error.errors[0];
      if (firstError.message) {
        const message = firstError.message;
        const statusCodeMatch = message.match(/^\d+\s*-\s*(.+)$/);
        if (statusCodeMatch) {
          try {
            const nestedError = JSON.parse(statusCodeMatch[1]);
            if (
              nestedError.errors &&
              Array.isArray(nestedError.errors) &&
              nestedError.errors.length > 0
            ) {
              const innerError = nestedError.errors[0];
              if (innerError.message) return innerError.message;
            }
          } catch {}
        }

        const jsonMatch = message.match(/\{.*\}/);
        if (jsonMatch) {
          try {
            const nestedError = JSON.parse(jsonMatch[0]);
            if (
              nestedError.errors &&
              Array.isArray(nestedError.errors) &&
              nestedError.errors.length > 0
            ) {
              const innerError = nestedError.errors[0];
              if (innerError.message) return innerError.message;
            }
          } catch {}
        }
        return message;
      }
    }

    if (
      error?.graphQLErrors &&
      Array.isArray(error.graphQLErrors) &&
      error.graphQLErrors.length > 0
    ) {
      const graphQLError = error.graphQLErrors[0];
      if (graphQLError.message) {
        return extractErrorMessage({
          errors: [{ message: graphQLError.message }],
        });
      }
    }

    if (error?.message) {
      return extractErrorMessage({ errors: [{ message: error.message }] });
    }

    return "Unknown Error";
  } catch {
    return "Unknown Error";
  }
}