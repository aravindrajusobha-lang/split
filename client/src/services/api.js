import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: import.meta.env.VITE_API_BASE_URL || '/api/v1' }),
  tagTypes: ['Households', 'Household', 'Bills', 'Payments', 'Reports', 'PaymentIntegration'],
  endpoints: (builder) => ({
    getHouseholds: builder.query({
      query: () => '/households',
      transformResponse: (response) => response.data,
      providesTags: ['Households'],
    }),
    createHousehold: builder.mutation({
      query: (body) => ({ url: '/households', method: 'POST', body }),
      transformResponse: (response) => response.data,
      invalidatesTags: ['Households'],
    }),
    getHousehold: builder.query({
      query: (id) => `/households/${id}`,
      transformResponse: (response) => response.data,
      providesTags: (result, error, id) => [{ type: 'Household', id }],
    }),
    addMember: builder.mutation({
      query: ({ householdId, ...body }) => ({
        url: `/households/${householdId}/members`,
        method: 'POST',
        body,
      }),
      transformResponse: (response) => response.data,
      invalidatesTags: (result, error, { householdId }) => [
        { type: 'Household', id: householdId },
        { type: 'Reports', id: householdId },
        { type: 'Bills', id: householdId },
      ],
    }),
    getBills: builder.query({
      query: (householdId) => `/households/${householdId}/bills`,
      transformResponse: (response) => response.data,
      providesTags: (result, error, id) => [{ type: 'Bills', id }],
    }),
    createBill: builder.mutation({
      query: ({ householdId, ...body }) => ({
        url: `/households/${householdId}/bills`,
        method: 'POST',
        body,
      }),
      transformResponse: (response) => response.data,
      invalidatesTags: (result, error, { householdId }) => [
        { type: 'Bills', id: householdId },
        { type: 'Reports', id: householdId },
      ],
    }),
    getPayments: builder.query({
      query: (householdId) => `/households/${householdId}/payments`,
      transformResponse: (response) => response.data,
      providesTags: (result, error, id) => [{ type: 'Payments', id }],
    }),
    recordPayment: builder.mutation({
      query: ({ householdId, billId, memberId }) => ({
        url: `/households/${householdId}/bills/${billId}/payments`,
        method: 'POST',
        body: { memberId },
      }),
      transformResponse: (response) => response.data,
      invalidatesTags: (result, error, { householdId }) => [
        { type: 'Bills', id: householdId },
        { type: 'Payments', id: householdId },
        { type: 'Reports', id: householdId },
      ],
    }),
    getReport: builder.query({
      query: ({ householdId, memberId }) => ({
        url: `/households/${householdId}/reports/summary`,
        params: memberId ? { memberId } : undefined,
      }),
      transformResponse: (response) => response.data,
      providesTags: (result, error, { householdId }) => [{ type: 'Reports', id: householdId }],
    }),
    getPaymentIntegrationStatus: builder.query({
      query: () => '/payments/integration-status',
      transformResponse: (response) => response.data,
      providesTags: ['PaymentIntegration'],
    }),
  }),
})

export const {
  useGetHouseholdsQuery,
  useCreateHouseholdMutation,
  useGetHouseholdQuery,
  useAddMemberMutation,
  useGetBillsQuery,
  useCreateBillMutation,
  useGetPaymentsQuery,
  useRecordPaymentMutation,
  useGetReportQuery,
  useGetPaymentIntegrationStatusQuery,
} = api
