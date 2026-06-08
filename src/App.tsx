import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import Login from "./pages/Login.tsx";
import Register from "./pages/Register.tsx";
import ForgotPassword from "./pages/ForgotPassword.tsx";
import VNeIDLogin from "./pages/VNeIDLogin.tsx";
import NotFound from "./pages/NotFound.tsx";
import SellerLayout from "./pages/seller/SellerLayout.tsx";
import SellerDashboard from "./pages/seller/SellerDashboard.tsx";
import SellerRevenue from "./pages/seller/SellerRevenue.tsx";
import SellerNotifications from "./pages/seller/SellerNotifications.tsx";
import SellerProducts from "./pages/seller/SellerProducts.tsx";
import SellerProductNew from "./pages/seller/SellerProductNew.tsx";
import SellerApiProductNew from "./pages/seller/SellerApiProductNew.tsx";
import SellerApiProductDetail from "./pages/seller/SellerApiProductDetail.tsx";
import SellerAnalysisProductNew from "./pages/seller/SellerAnalysisProductNew.tsx";
import SellerAnalysisProductDetail from "./pages/seller/SellerAnalysisProductDetail.tsx";
import SellerPricing from "./pages/seller/SellerPricing.tsx";
import SellerSandbox from "./pages/seller/SellerSandbox.tsx";
import SellerSandboxList from "./pages/seller/SellerSandboxList.tsx";
import SellerSandboxDetail from "./pages/seller/SellerSandboxDetail.tsx";
import SellerSandboxNew from "./pages/seller/SellerSandboxNew.tsx";
import SellerSandboxRegistrations from "./pages/seller/SellerSandboxRegistrations.tsx";
import SellerProductDetail from "./pages/seller/SellerProductDetail.tsx";
import SellerAuctions from "./pages/seller/SellerAuctions.tsx";
import SellerAuctionDetail from "./pages/seller/SellerAuctionDetail.tsx";
import SellerAuctionNew from "./pages/seller/SellerAuctionNew.tsx";
import SellerAuctionView from "./pages/seller/SellerAuctionView.tsx";
import SellerAuctionSubmissions from "./pages/seller/SellerAuctionSubmissions.tsx";
import SellerOrders from "./pages/seller/SellerOrders.tsx";
import SellerOrderDetail from "./pages/seller/SellerOrderDetail.tsx";
import SellerExploitRegistrations from "./pages/seller/SellerExploitRegistrations.tsx";
import SellerRFQ from "./pages/seller/SellerRFQ.tsx";
import SellerRFQDetail from "./pages/seller/SellerRFQDetail.tsx";
import SellerRFQQuote from "./pages/seller/SellerRFQQuote.tsx";
import SellerRFQHistory from "./pages/seller/SellerRFQHistory.tsx";
import SellerCRM from "./pages/seller/SellerCRM.tsx";
import SellerComplaints from "./pages/seller/SellerComplaints.tsx";
import SellerWallet from "./pages/seller/SellerWallet.tsx";
import SellerSupport from "./pages/seller/SellerSupport.tsx";
import SellerAuditLog from "./pages/seller/SellerAuditLog.tsx";
import SellerSettings from "./pages/seller/SellerSettings.tsx";
import SellerCategories from "./pages/seller/SellerCategories.tsx";
import SellerComboDetail from "./pages/seller/SellerComboDetail.tsx";
import SellerContracts from "./pages/seller/SellerContracts.tsx";
import SellerViolations from "./pages/seller/SellerViolations.tsx";
import SellerRatings from "./pages/seller/SellerRatings.tsx";
import SellerComments from "./pages/seller/SellerComments.tsx";
import SellerDataVerification from "./pages/seller/SellerDataVerification.tsx";
import SellerValuation from "./pages/seller/SellerValuation.tsx";
import SellerInvoices from "./pages/seller/SellerInvoices.tsx";
import SellerInvoiceDetail from "./pages/seller/SellerInvoiceDetail.tsx";

import SellerNews from "./pages/seller/SellerNews.tsx";
import SellerNewsDetail from "./pages/seller/SellerNewsDetail.tsx";
import SellerTradeFormats from "./pages/seller/SellerTradeFormats.tsx";
import SellerFAQ from "./pages/seller/SellerFAQ.tsx";
import SellerFeedback from "./pages/seller/SellerFeedback.tsx";
import SellerTickets from "./pages/seller/SellerTickets.tsx";
import SellerTicketDetail from "./pages/seller/SellerTicketDetail.tsx";
import SellerTicketNew from "./pages/seller/SellerTicketNew.tsx";
import SellerEContracts from "./pages/seller/SellerEContracts.tsx";
import SellerEContractDetail from "./pages/seller/SellerEContractDetail.tsx";
import SellerEContractNew from "./pages/seller/SellerEContractNew.tsx";
import TransactionConfirm from "./pages/seller/TransactionConfirm.tsx";


const queryClient = new QueryClient();
const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/vneid-login" element={<VNeIDLogin />} />
          <Route path="/transactions/:id/confirm" element={<TransactionConfirm />} />
          <Route path="/seller" element={<SellerLayout />}>
            <Route index element={<SellerDashboard />} />
            <Route path="revenue" element={<SellerRevenue />} />
            <Route path="notifications" element={<SellerNotifications />} />
            <Route path="products" element={<SellerProducts />} />
            <Route path="products/new" element={<SellerProductNew />} />
            <Route path="api-products/new" element={<SellerApiProductNew />} />
            <Route path="api-products/:id/edit" element={<SellerApiProductNew />} />
            <Route path="api-products/:id" element={<SellerApiProductDetail />} />
            <Route path="analysis-products/new" element={<SellerAnalysisProductNew />} />
            <Route path="analysis-products/:id/edit" element={<SellerAnalysisProductNew />} />
            <Route path="analysis-products/:id" element={<SellerAnalysisProductDetail />} />
            <Route path="products/:id" element={<SellerProductDetail />} />
            <Route path="pricing" element={<SellerPricing />} />
            <Route path="sandbox" element={<SellerSandbox />}>
              <Route index element={<SellerSandboxList />} />
              <Route path="new" element={<SellerSandboxNew />} />
              <Route path=":id" element={<SellerSandboxDetail />} />
              <Route path="registrations" element={<SellerSandboxRegistrations />} />
              
            </Route>
            <Route path="data-verification" element={<SellerDataVerification />} />
            <Route path="valuation" element={<SellerValuation />} />
            <Route path="trade-formats" element={<SellerTradeFormats />} />
            <Route path="news" element={<SellerNews />} />
            <Route path="news/:id" element={<SellerNewsDetail />} />
            <Route path="faq" element={<SellerFAQ />} />
            <Route path="feedback" element={<SellerFeedback />} />
            
            <Route path="auctions" element={<SellerAuctions />} />
            <Route path="auctions/new" element={<SellerAuctionNew />} />
            <Route path="auctions/:id" element={<SellerAuctionDetail />} />
            <Route path="auctions/:id/edit" element={<SellerAuctionNew />} />
            <Route path="auctions/:id/view" element={<SellerAuctionView />} />
            <Route path="auctions/submissions" element={<SellerAuctionSubmissions />} />
            <Route path="orders" element={<SellerOrders />} />
            <Route path="orders/:id" element={<SellerOrderDetail />} />
            <Route path="exploit-registrations" element={<SellerExploitRegistrations />} />
            <Route path="contracts" element={<SellerContracts />} />
            <Route path="rfq" element={<SellerRFQ />} />
            <Route path="rfq/:id" element={<SellerRFQDetail />} />
            <Route path="rfq/:id/chao-gia" element={<SellerRFQQuote />} />
            <Route path="rfq/:id/lich-su" element={<SellerRFQHistory />} />
            <Route path="crm" element={<SellerCRM />} />
            <Route path="reviews" element={<SellerRatings />} />
            <Route path="ratings" element={<SellerRatings />} />
            <Route path="comments" element={<SellerRatings />} />
            <Route path="tickets" element={<SellerTickets />} />
            <Route path="tickets/new" element={<SellerTicketNew />} />
            <Route path="tickets/:id" element={<SellerTicketDetail />} />
            <Route path="e-contracts" element={<SellerEContracts />} />
            <Route path="e-contracts/new" element={<SellerEContractNew />} />
            <Route path="e-contracts/:id" element={<SellerEContractDetail />} />
            <Route path="wallet" element={<SellerWallet />} />
            <Route path="invoices" element={<SellerInvoices />} />
            <Route path="invoices/:id" element={<SellerInvoiceDetail />} />
            <Route path="support" element={<SellerSupport />} />
            <Route path="audit" element={<SellerAuditLog />} />
            <Route path="violations" element={<SellerViolations />} />
            <Route path="categories" element={<SellerCategories />} />
            <Route path="settings" element={<SellerSettings />} />
            <Route path="combos/:id" element={<SellerComboDetail />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
