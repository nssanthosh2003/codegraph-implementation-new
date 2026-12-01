import { useGlobalStore } from "@/common/store/globalStore";
import { useGlobalStore as useCheckoutStore } from "@/common/store/store/globalStore";
import type { ApiRawResponse } from "@/common/store/globalStore";
import { ORDER_CONFIRMATION_QUERY } from "./queries";
import { orderRetrieveService } from "@/shared/services/order-retrieve/orderRetrieveService";
import { BaseGraphQLService } from "@/shared/servicesUtils/base/BaseGraphQLService";
import { ServiceEndpoint } from "@/shared/servicesUtils/config/endpoints";
import { ApolloError } from "@apollo/client";
import { BookingRecordsService } from "@/shared/services/bookingRecords/bookingRecordsService";

interface Input {
  setOrderId: (id: string) => void;
  setOrderDetails: (details: any) => void;
  setBookingStep: (step: string) => void;
  setCollapsibleSections: (sections: any) => void;
  setPaymentDetailsConfirmed: (confirmed: boolean) => void;
  setRetrieveOrderDetails: (details: any) => void;
}

class CheckoutConfirmService extends BaseGraphQLService {
  private API_URL = "/api/order-confirmation";
  protected endpoint = ServiceEndpoint.ORDER_CONFIRMATION;

  async initiateRequest(request: Input): Promise<void> {
    const { collapsibleSections } = useGlobalStore.getState();
    const { checkoutId } = useCheckoutStore.getState();
    console.log("checkoutId from the orderCofirm api", checkoutId);
    try {
      const builtRequest = this.buildRequest(request);

      const result = await this.mutate(
        ORDER_CONFIRMATION_QUERY,
        { checkoutID: checkoutId }
      );

      if (result.errors) {
        console.error("GraphQL errors:", result.errors);
        throw new Error(`GraphQL error: ${result.errors[0].message}`);
      }

      const orderData = result.ConfirmCheckout;
      const orderDetailsId = orderData?.id;

      const token = useCheckoutStore.getState().salesforceData?.parameters?.token;
      if (token) {
        const bookingRecordResponse = await BookingRecordsService.updateBookingRecordLocator({
          token,
          recordLocator: orderDetailsId,
        });
        console.log("bookingRecordResponse", bookingRecordResponse);
      }

      // Retrieve complete order details using the order-retrieve service
      const retrieveData = await orderRetrieveService.initiateRequest(
        orderDetailsId,
        orderData.passengers[0].identityDetails.lastName
      );

      request.setOrderId(orderDetailsId);
      request.setOrderDetails(orderData);
      request.setRetrieveOrderDetails(retrieveData);
      request.setBookingStep("order-confirmation");
      request.setCollapsibleSections({
        ...collapsibleSections,
        seat: false,
        services: false,
        payment: false,
        guestDetails: false,
        flights: false,
      });
      request.setPaymentDetailsConfirmed(true);

    } catch (error) {
      if (error instanceof ApolloError) {
        const networkError = error.networkError as any;
        const serverMessage =
          networkError?.result?.error?.message ||
          networkError?.result?.error?.[0]?.message ||
          networkError?.bodyText ||
          error.message;
        console.error("Server error message:", serverMessage);
        const errWithHeaders = new Error(serverMessage) as Error & {
          headers?: Record<string, string>;
          rawResponse?: ApiRawResponse;
        };
        const headers: Record<string, string> = {};
        if (networkError?.response?.headers) {
          const responseHeaders = networkError.response.headers;
          ["ama-request-id", "ama-request-date", "x-trace-id"].forEach(
            (key) => {
              const value = responseHeaders.get?.(key) || responseHeaders[key];
              if (value) headers[key] = value;
            }
          );
        }
        if (Object.keys(headers).length > 0) errWithHeaders.headers = headers;
        if (networkError?.result)
          errWithHeaders.rawResponse = networkError.result;
        throw errWithHeaders;
      }
      console.error("Checkout Confirm API error:", error);
      throw error;
    }
  }

  buildRequest(request: Input): Input {
    return request;
  }
}

export const checkoutConfirmService = new CheckoutConfirmService();

// export async function checkoutConfirm(
//   setOrderId: (id: string) => void,
//   setOrderDetails: (details: any) => void,
//   setBookingStep: (step: string) => void,
//   setCollapsibleSections: (sections: any) => void,
//   setPaymentDetailsConfirmed: (confirmed: boolean) => void,
//   setRetrieveOrderDetails: (details: any) => void
// ): Promise<void> {
//   const { collapsibleSections } = useGlobalStore.getState();
//   const { checkoutId } = useCheckoutStore.getState();
//   console.log("checkoutId from the orderCofirm api", checkoutId);

//   try {
//     // fetch('/api/order-confirmation') — confirms checkout and gets order ID
//     const confirmationResponse = await fetch("/api/order-confirmation", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({
//         query: ORDER_CONFIRMATION_QUERY,
//         variables: {
//           checkoutID: checkoutId,
//         },
//       }),
//     });

//     if (!confirmationResponse.ok) {
//       const errorBody = await confirmationResponse.json().catch(() => null);
//       const err = new Error(
//         `Order Confirmation API Error: ${confirmationResponse.status} ${confirmationResponse.statusText}`
//       ) as Error & {
//         headers: Record<string, string>;
//         rawResponse?: ApiRawResponse;
//       };
//       err.headers = {
//         "ama-request-id":
//           confirmationResponse.headers.get("ama-request-id") || "",
//         "ama-request-date":
//           confirmationResponse.headers.get("ama-request-date") || "",
//       };
//       if (errorBody) err.rawResponse = errorBody;
//       throw err;
//     }

//     const confirmationResult = await confirmationResponse.json();
//     const orderData = confirmationResult.data?.ConfirmCheckout;
//     const orderDetailsId = orderData?.id;

//     if (!orderDetailsId) {
//       throw new Error("Order confirmed but no order ID found in response");
//     }

//     // Retrieve complete order details using the order-retrieve service
//     const retrieveData = await orderRetrieveService.initiateRequest(
//       orderDetailsId
//     );

//     setOrderId(orderDetailsId);
//     setOrderDetails(orderData);
//     setRetrieveOrderDetails(retrieveData);
//     setBookingStep("order-confirmation");
//     setCollapsibleSections({
//       ...collapsibleSections,
//       seat: false,
//       services: false,
//       payment: false,
//       guestDetails: false,
//       flights: false,
//     });
//     setPaymentDetailsConfirmed(true);
//   } catch (error) {
//     console.error("Error in checkout confirm:", error);
//     throw error;
//   }
// }
