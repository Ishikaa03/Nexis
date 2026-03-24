
import { AccountCard } from './_components/account-card';
import { getUserAccounts } from '@/actions/dashboard';
import CreateAccountDrawer from '@/components/create-account-drawer';
import { Card,CardContent } from '@/components/ui/card';
import { BudgetProgress } from './_components/budget-progress';
import { DashboardOverview } from './_components/transaction-overview';
import { Suspense } from 'react';
import { Plus } from 'lucide-react';
import { getDashboardData } from '@/actions/dashboard';

import React from 'react';


async function DashboardPage() {
  const accounts = await getUserAccounts();
  const transactions = await getDashboardData();
  const defaultAccount = accounts.find((a) => a.isDefault);
  
  return (
    <div className='space-y-6'>
      <div className='px-5'>
        <h1 className='text-4xl font-bold mb-6'>Dashboard</h1>
      </div>

      {/* {Budget progress} */}
      <div className='px-5'>
        {defaultAccount && (
          <BudgetProgress
          initialBudget={defaultAccount?.budget}
          currentExpenses={defaultAccount?.balance||0}
          />
        )}
      </div>

      {/* {overview} */}
      <div className='px-5'>
        <Suspense fallback={"Loading overview..."}>
          <DashboardOverview
          accounts={accounts}
          transactions={transactions || []}
          />
        </Suspense>
      </div>

      {/* {Account Grid} */}
      <div className='px-5'>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <CreateAccountDrawer>
            <Card className="hover:shadow-md transition-shadow cursor-pointer border-dashed">
              <CardContent className="flex flex-col items-center justify-center text-muted-foreground h-full pt-5">
                <Plus className="h-10 w-10 mb-2"></Plus>
                <p className="text-sm font-medium">Add new Account</p>
              </CardContent>
            </Card>
          </CreateAccountDrawer>

          {accounts.length>0 && accounts?.map((account) => {
            return <AccountCard key={account.id} account={account} />;
          })}
        </div>
      </div>
    </div>
  )
}

export default DashboardPage;
