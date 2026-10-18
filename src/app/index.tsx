import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  SafeAreaView,
  StatusBar,
  Dimensions,
} from 'react-native';

const C = {
  primary: '#1d4ed8',
  primaryDark: '#0f172a',
  bg: '#f8fafc',
  card: '#ffffff',
  text: '#0f172a',
  sub: '#64748b',
  border: '#e2e8f0',
  income: '#16a34a',
  expense: '#dc2626',
  badge: '#eff6ff',
  accent: '#f59e0b',
  purple: '#8b5cf6',
};

export default function AppemanSystem() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'modules' | 'projects' | 'finance' | 'ai'>('dashboard');
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalType, setModalType] = useState<'project' | 'transaction' | 'task'>('project');

  // Dashboard Stats State
  const [balance, setBalance] = useState('37,500,000');
  const [income, setIncome] = useState('40,000,000');
  const [expense, setExpense] = useState('2,500,000');

  // Input states
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');

  // Sample Data Stores
  const [projects, setProjects] = useState([
    { id: '1', title: 'طراحی هویت بصری', client: 'زاگرس یدک', amount: '45,000,000', profit: '40,000,000', status: 'تکمیل شده', color: '#16a34a' },
    { id: '2', title: 'توسعه اپلیکیشن موبایل', client: 'فروشگاه آنلاین', amount: '85,000,000', profit: '73,000,000', status: 'در حال انجام', color: '#2563eb' },
  ]);

  const [transactions, setTransactions] = useState([
    { id: '1', title: 'پیش‌پرداخت قرارداد طراحی', cat: 'درآمد پروژه', amount: '+15,000,000', type: 'in', date: '۱۴۰۳/۰۷/۲۵' },
    { id: '2', title: 'هزینه سرور ابری و دامنه', cat: 'زیرساخت', amount: '-2,500,000', type: 'out', date: '۱۴۰۳/۰۷/۲۴' },
  ]);

  const modulesList = [
    { id: 1, name: 'داشبورد مدیریتی', icon: '📊', desc: 'نمای ۳۶۰ درجه وضعیت کل کسب‌وکار' },
    { id: 2, name: 'حسابداری و مالی', icon: '🏦', desc: 'مدیریت حساب‌ها، صندوق و اسناد مالی' },
    { id: 3, name: 'مدیریت درآمد و هزینه', icon: '💳', desc: 'فاکتورها، هزینه‌های ثابت و متغیر' },
    { id: 4, name: 'گزارش‌های مالی', icon: '📈', desc: 'سود و زیان، جریان نقدی و تراز مالی' },
    { id: 5, name: 'مدیریت پروژه‌ها', icon: '📁', desc: 'بودجه، سودآوری و پیشرفت زمانی' },
    { id: 6, name: 'مدیریت مشتریان (CRM)', icon: '👥', desc: 'اطلاعات مشتری، پرداخت‌ها و تعاملات' },
    { id: 7, name: 'مدیریت فروش', icon: '🛒', desc: 'فروش خدمات، فاکتور و پیگیری سفارش' },
    { id: 8, name: 'بدهی و مطالبات', icon: '⏳', desc: 'سررسید چک‌ها، اقساط و طلب‌ها' },
    { id: 9, name: 'مدیریت تیم و حقوق', icon: '👔', desc: 'پرسنل، دستمزد، پاداش و وظایف' },
    { id: 10, name: 'وظایف و تسک‌ها', icon: '✅', desc: 'برنامه روزانه و اولویت‌بندی کارها' },
    { id: 11, name: 'مدیریت دارایی‌ها', icon: '🏢', desc: 'تجهیزات، استهلاک و موجودی کالا' },
    { id: 12, name: 'بودجه‌بندی', icon: '🎯', desc: 'تخصیص بودجه و کنترل هزینه‌ها' },
    { id: 13, name: 'دستیار هوش مصنوعی', icon: '🤖', desc: 'تحلیل داده و پیش‌بینی جریان نقدینگی' },
    { id: 14, name: 'مدیریت پیامک بانکی', icon: '💬', desc: 'ثبت خودکار تراکنش از روی پیامک' },
    { id: 15, name: 'درگاه و اتصال بانکی', icon: '🔗', desc: 'تطبیق خودکار پرداخت‌ها و واریزی‌ها' },
    { id: 16, name: 'گزارش هوشمند روزانه', icon: '⚡', desc: 'خلاصه وضعیت صبحگاهی به مدیریت' },
    { id: 17, name: 'مدیریت اسناد و فایل', icon: '📑', desc: 'قراردادها، رسیدها و فاکتورها' },
    { id: 18, name: 'تحلیل تریدینگ‌ویو', icon: '📉', desc: 'نمایش و ارزیابی پرتفوی سرمایه‌گذاری' },
    { id: 19, name: 'سیستم هشدارها', icon: '🔔', desc: 'سررسید اقساط و سقف هزینه‌ها' },
    { id: 20, name: 'خروجی اکسل و PDF', icon: '📤', desc: 'گزارش‌گیری استاندارد حسابداری' },
    { id: 21, name: 'امنیت و سطوح دسترسی', icon: '🛡️', desc: 'نقش کاربران و تاریخچه لاگ‌ها' },
    { id: 22, name: 'چند کسب‌وکاری', icon: '🏢', desc: 'مدیریت مستقل چند شرکت در یک پنل' },
    { id: 23, name: 'پیش‌بینی مالی آتی', icon: '🔮', desc: 'تخمین درآمد و کمبود نقدینگی ماه بعد' },
    { id: 24, name: 'تنظیمات و شخصی‌سازی', icon: '⚙️', desc: 'قالب تاریک، ارزها و ماژول‌ها' },
  ];

  const handleCreate = () => {
    if (!title) return;
    if (modalType === 'project') {
      setProjects([
        {
          id: Date.now().toString(),
          title,
          client: category || 'مشتری مستقیم',
          amount: amount || '۰',
          profit: amount || '۰',
          status: 'در حال انجام',
          color: '#2563eb',
        },
        ...projects,
      ]);
    } else {
      setTransactions([
        {
          id: Date.now().toString(),
          title,
          cat: category || 'عمومی',
          amount: (modalType === 'transaction' ? '+' : '-') + amount,
          type: 'in',
          date: 'امروز',
        },
        ...transactions,
      ]);
    }
    setTitle('');
    setAmount('');
    setCategory('');
    setShowAddModal(false);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.primaryDark} />

      {/* Top Header */}
      <View style={styles.topHeader}>
        <View style={styles.headerInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>M</Text>
          </View>
          <View style={styles.headerTextWrap}>
            <Text style={styles.headerBrand}>مدار استودیو</Text>
            <Text style={styles.headerSub}>مرکز کنترل جامع کسب‌وکار (Appeman)</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.quickAddBtn} onPress={() => setShowAddModal(true)}>
          <Text style={styles.quickAddText}>+ عملیات سریع</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* TAB 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <View style={styles.tabContent}>
            {/* Balance Card */}
            <View style={styles.mainBalanceCard}>
              <Text style={styles.mainBalanceLabel}>موجودی خالص حساب‌ها و صندوق</Text>
              <View style={styles.balanceRow}>
                <Text style={styles.currency}>تومان</Text>
                <Text style={styles.mainBalanceValue}>{balance}</Text>
              </View>

              <View style={styles.balanceStatsRow}>
                <View style={styles.miniStatBox}>
                  <Text style={styles.statLabel}>کل درآمد ماهانه</Text>
                  <Text style={[styles.statValue, { color: C.income }]}>+{income} ت</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.miniStatBox}>
                  <Text style={styles.statLabel}>کل هزینه‌ها</Text>
                  <Text style={[styles.statValue, { color: C.expense }]}>-{expense} ت</Text>
                </View>
              </View>
            </View>

            {/* Smart Daily Briefing Alert (Module 16) */}
            <View style={styles.alertCard}>
              <Text style={styles.alertTitle}>⚡ گزارش هوشمند صبحگاهی</Text>
              <Text style={styles.alertDesc}>
                ۲ پروژه نزدیک موعد تحویل و ۱ سررسید پرداخت چک تا ۳ روز آینده وجود دارد. تراز نقدینگی مثبت است.
              </Text>
            </View>

            {/* Quick Modules Shortcuts */}
            <View style={styles.sectionHeader}>
              <TouchableOpacity onPress={() => setActiveTab('modules')}>
                <Text style={styles.sectionLink}>مشاهده همه ۲۴ بخش</Text>
              </TouchableOpacity>
              <Text style={styles.sectionTitle}>دسترسی سریع بخش‌ها</Text>
            </View>
            <View style={styles.modulesGrid}>
              {modulesList.slice(0, 6).map((m) => (
                <TouchableOpacity
                  key={m.id}
                  style={styles.moduleItem}
                  onPress={() => {
                    if (m.id === 5) setActiveTab('projects');
                    else if (m.id === 2 || m.id === 3) setActiveTab('finance');
                    else setActiveTab('modules');
                  }}>
                  <Text style={styles.moduleIcon}>{m.icon}</Text>
                  <Text style={styles.moduleName} numberOfLines={1}>{m.name}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Active Projects (Module 5) */}
            <View style={styles.sectionHeader}>
              <TouchableOpacity onPress={() => setActiveTab('projects')}>
                <Text style={styles.sectionLink}>مدیریت همه</Text>
              </TouchableOpacity>
              <Text style={styles.sectionTitle}>پروژه‌های در جریان ({projects.length})</Text>
            </View>
            {projects.map((p) => (
              <View key={p.id} style={styles.cardItem}>
                <View style={styles.cardItemRight}>
                  <Text style={styles.cardItemTitle}>{p.title}</Text>
                  <Text style={styles.cardItemSub}>{p.client} • سود پیش‌بینی: {p.profit} ت</Text>
                </View>
                <View style={styles.cardItemLeft}>
                  <Text style={styles.cardItemAmount}>{p.amount} ت</Text>
                  <Text style={[styles.cardItemStatus, { color: p.color }]}>{p.status}</Text>
                </View>
              </View>
            ))}

            {/* Recent Transactions (Module 3) */}
            <View style={styles.sectionHeader}>
              <TouchableOpacity onPress={() => setActiveTab('finance')}>
                <Text style={styles.sectionLink}>دفتر تراکنش‌ها</Text>
              </TouchableOpacity>
              <Text style={styles.sectionTitle}>آخرین تراکنش‌های مالی</Text>
            </View>
            {transactions.map((t) => (
              <View key={t.id} style={styles.cardItem}>
                <View style={styles.cardItemRight}>
                  <Text style={styles.cardItemTitle}>{t.title}</Text>
                  <Text style={styles.cardItemSub}>{t.cat} • {t.date}</Text>
                </View>
                <View style={styles.cardItemLeft}>
                  <Text style={[styles.cardItemAmount, { color: t.type === 'in' ? C.income : C.expense }]}>
                    {t.amount} ت
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* TAB 2: ALL 24 MODULES */}
        {activeTab === 'modules' && (
          <View style={styles.tabContent}>
            <Text style={styles.pageHeaderTitle}>تمام ماژول‌های سیستم Appeman</Text>
            <Text style={styles.pageHeaderSub}>۲۴ بخش یکپارچه مدیریت کسب‌وکار</Text>
            {modulesList.map((m) => (
              <TouchableOpacity
                key={m.id}
                style={styles.fullModuleCard}
                onPress={() => {
                  if (m.id === 5) setActiveTab('projects');
                  else if (m.id === 2 || m.id === 3 || m.id === 4) setActiveTab('finance');
                  else if (m.id === 13) setActiveTab('ai');
                }}>
                <View style={styles.fullModuleIconBox}>
                  <Text style={{ fontSize: 22 }}>{m.icon}</Text>
                </View>
                <View style={styles.fullModuleContent}>
                  <Text style={styles.fullModuleName}>{m.id}. {m.name}</Text>
                  <Text style={styles.fullModuleDesc}>{m.desc}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* TAB 3: PROJECTS (Module 5) */}
        {activeTab === 'projects' && (
          <View style={styles.tabContent}>
            <View style={styles.flexRowBetween}>
              <TouchableOpacity
                style={styles.actionBtnSmall}
                onPress={() => {
                  setModalType('project');
                  setShowAddModal(true);
                }}>
                <Text style={styles.actionBtnText}>+ تعریف پروژه جدید</Text>
              </TouchableOpacity>
              <Text style={styles.pageHeaderTitle}>مدیریت پروژه‌ها و قراردادها</Text>
            </View>
            {projects.map((p) => (
              <View key={p.id} style={styles.projectDetailCard}>
                <View style={styles.projectHeaderRow}>
                  <Text style={[styles.cardItemStatus, { color: p.color }]}>{p.status}</Text>
                  <Text style={styles.projectTitleBig}>{p.title}</Text>
                </View>
                <Text style={styles.projectClient}>کارفرما: {p.client}</Text>
                <View style={styles.projectStatsRow}>
                  <View>
                    <Text style={styles.projMiniLabel}>مبلغ قرارداد</Text>
                    <Text style={styles.projMiniVal}>{p.amount} تومان</Text>
                  </View>
                  <View>
                    <Text style={styles.projMiniLabel}>سود خالص تخمینی</Text>
                    <Text style={[styles.projMiniVal, { color: C.income }]}>{p.profit} تومان</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* TAB 4: FINANCE & ACCOUNTS (Modules 2, 3, 4, 8) */}
        {activeTab === 'finance' && (
          <View style={styles.tabContent}>
            <View style={styles.flexRowBetween}>
              <TouchableOpacity
                style={styles.actionBtnSmall}
                onPress={() => {
                  setModalType('transaction');
                  setShowAddModal(true);
                }}>
                <Text style={styles.actionBtnText}>+ ثبت تراکنش</Text>
              </TouchableOpacity>
              <Text style={styles.pageHeaderTitle}>امور مالی و حسابداری</Text>
            </View>
            <View style={styles.financeSummaryBox}>
              <Text style={styles.statLabel}>تراز نقدی کل سیستم</Text>
              <Text style={styles.mainBalanceValue}>{balance} تومان</Text>
            </View>
            <Text style={[styles.sectionTitle, { marginTop: 16 }]}>ریز تراکنش‌ها و اسناد</Text>
            {transactions.map((t) => (
              <View key={t.id} style={styles.cardItem}>
                <View style={styles.cardItemRight}>
                  <Text style={styles.cardItemTitle}>{t.title}</Text>
                  <Text style={styles.cardItemSub}>{t.cat} • {t.date}</Text>
                </View>
                <View style={styles.cardItemLeft}>
                  <Text style={[styles.cardItemAmount, { color: t.type === 'in' ? C.income : C.expense }]}>
                    {t.amount} ت
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* TAB 5: AI ASSISTANT (Module 13) */}
        {activeTab === 'ai' && (
          <View style={styles.tabContent}>
            <Text style={styles.pageHeaderTitle}>دستیار هوشمند مالی و کسب‌وکار</Text>
            <Text style={styles.pageHeaderSub}>تحلیل نقدینگی، سودآوری پروژه‌ها و مشاور مالی هوشمند</Text>
            <View style={styles.aiMessageBox}>
              <Text style={styles.aiTitle}>🤖 تحلیل وضعیت مالی این ماه:</Text>
              <Text style={styles.aiBody}>
                درآمد شما نسبت به ماه گذشته ۲۲٪ رشد داشته است. بیشترین هزینه مربوط به زیرساخت سرورها بوده است. با حفظ این روند، سود ناخالص فصل پاییز بیش از ۱۲۰ میلیون تومان برآورد می‌شود.
              </Text>
            </View>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Floating Modal for Add Project / Transaction */}
      <Modal visible={showAddModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {modalType === 'project' ? 'ثبت پروژه جدید' : 'ثبت سند و تراکنش مالی'}
            </Text>

            <TextInput
              placeholder={modalType === 'project' ? 'عنوان پروژه (مثلا طراحی سایت)' : 'عنوان تراکنش'}
              placeholderTextColor="#94a3b8"
              value={title}
              onChangeText={setTitle}
              style={styles.modalInput}
            />

            <TextInput
              placeholder="مبلغ به تومان"
              placeholderTextColor="#94a3b8"
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
              style={styles.modalInput}
            />

            <TextInput
              placeholder={modalType === 'project' ? 'نام کارفرما یا دسته‌بندی' : 'دسته‌بندی (مثلا سرور، حقوق، فروش)'}
              placeholderTextColor="#94a3b8"
              value={category}
              onChangeText={setCategory}
              style={styles.modalInput}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.mBtn, styles.mBtnConfirm]} onPress={handleCreate}>
                <Text style={styles.mBtnTextConfirm}>ثبت در سیستم</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.mBtn, styles.mBtnCancel]} onPress={() => setShowAddModal(false)}>
                <Text style={styles.mBtnTextCancel}>انصراف</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Fixed Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('dashboard')}>
          <Text style={[styles.navIcon, activeTab === 'dashboard' && styles.navActive]}>📊</Text>
          <Text style={[styles.navText, activeTab === 'dashboard' && styles.navActiveText]}>داشبورد</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('projects')}>
          <Text style={[styles.navIcon, activeTab === 'projects' && styles.navActive]}>📁</Text>
          <Text style={[styles.navText, activeTab === 'projects' && styles.navActiveText]}>پروژه‌ها</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('finance')}>
          <Text style={[styles.navIcon, activeTab === 'finance' && styles.navActive]}>💳</Text>
          <Text style={[styles.navText, activeTab === 'finance' && styles.navActiveText]}>تراکنش‌ها</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('modules')}>
          <Text style={[styles.navIcon, activeTab === 'modules' && styles.navActive]}>🗂️</Text>
          <Text style={[styles.navText, activeTab === 'modules' && styles.navActiveText]}>۲۴ بخش</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('ai')}>
          <Text style={[styles.navIcon, activeTab === 'ai' && styles.navActive]}>🤖</Text>
          <Text style={[styles.navText, activeTab === 'ai' && styles.navActiveText]}>هوش مصنوعی</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.primaryDark },
  container: { flex: 1, backgroundColor: C.bg },
  topHeader: {
    backgroundColor: C.primaryDark,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerInfo: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
  avatar: { width: 38, height: 38, borderRadius: 10, backgroundColor: C.primary, justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#ffffff', fontWeight: '800', fontSize: 16 },
  headerTextWrap: { alignItems: 'flex-end' },
  headerBrand: { color: '#ffffff', fontSize: 15, fontWeight: '700' },
  headerSub: { color: '#94a3b8', fontSize: 10, marginTop: 2 },
  quickAddBtn: { backgroundColor: C.primary, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8 },
  quickAddText: { color: '#ffffff', fontSize: 11, fontWeight: '700' },

  tabContent: { padding: 16 },
  mainBalanceCard: { backgroundColor: C.card, borderRadius: 16, padding: 18, borderWidth: 1, borderColor: C.border, marginBottom: 14 },
  mainBalanceLabel: { fontSize: 12, color: C.sub, textAlign: 'right' },
  balanceRow: { flexDirection: 'row-reverse', alignItems: 'baseline', gap: 6, marginVertical: 8 },
  mainBalanceValue: { fontSize: 26, fontWeight: '800', color: C.text },
  currency: { fontSize: 12, color: C.sub },
  balanceStatsRow: { flexDirection: 'row-reverse', borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 12, marginTop: 8 },
  miniStatBox: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, backgroundColor: C.border },
  statLabel: { fontSize: 11, color: C.sub },
  statValue: { fontSize: 14, fontWeight: '700', marginTop: 4 },

  alertCard: { backgroundColor: '#eff6ff', borderWidth: 1, borderColor: '#bfdbfe', borderRadius: 12, padding: 12, marginBottom: 16 },
  alertTitle: { fontSize: 12, fontWeight: '700', color: C.primary, textAlign: 'right', marginBottom: 4 },
  alertDesc: { fontSize: 11, color: '#1e3a8a', textAlign: 'right', lineHeight: 18 },

  sectionHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, marginTop: 6 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: C.text },
  sectionLink: { fontSize: 11, color: C.primary, fontWeight: '600' },

  modulesGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  moduleItem: { width: '31%', backgroundColor: C.card, borderRadius: 12, padding: 10, alignItems: 'center', borderWidth: 1, borderColor: C.border },
  moduleIcon: { fontSize: 22, marginBottom: 6 },
  moduleName: { fontSize: 10, fontWeight: '700', color: C.text, textAlign: 'center' },

  cardItem: { backgroundColor: C.card, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: C.border, marginBottom: 8, flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  cardItemRight: { alignItems: 'flex-end', flex: 1 },
  cardItemTitle: { fontSize: 12, fontWeight: '700', color: C.text },
  cardItemSub: { fontSize: 10, color: C.sub, marginTop: 3 },
  cardItemLeft: { alignItems: 'flex-start' },
  cardItemAmount: { fontSize: 12, fontWeight: '700' },
  cardItemStatus: { fontSize: 10, fontWeight: '600', marginTop: 2 },

  fullModuleCard: { backgroundColor: C.card, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: C.border, marginBottom: 8, flexDirection: 'row-reverse', alignItems: 'center', gap: 12 },
  fullModuleIconBox: { width: 44, height: 44, borderRadius: 10, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  fullModuleContent: { flex: 1, alignItems: 'flex-end' },
  fullModuleName: { fontSize: 13, fontWeight: '700', color: C.text },
  fullModuleDesc: { fontSize: 11, color: C.sub, marginTop: 3, textAlign: 'right' },

  pageHeaderTitle: { fontSize: 16, fontWeight: '800', color: C.text, textAlign: 'right' },
  pageHeaderSub: { fontSize: 11, color: C.sub, textAlign: 'right', marginBottom: 16, marginTop: 2 },
  flexRowBetween: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  actionBtnSmall: { backgroundColor: C.primary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  actionBtnText: { color: '#ffffff', fontSize: 11, fontWeight: '700' },

  projectDetailCard: { backgroundColor: C.card, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: C.border, marginBottom: 10 },
  projectHeaderRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  projectTitleBig: { fontSize: 13, fontWeight: '700', color: C.text },
  projectClient: { fontSize: 11, color: C.sub, textAlign: 'right', marginVertical: 6 },
  projectStatsRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 8, marginTop: 4 },
  projMiniLabel: { fontSize: 10, color: C.sub, textAlign: 'right' },
  projMiniVal: { fontSize: 12, fontWeight: '700', color: C.text, marginTop: 2 },

  financeSummaryBox: { backgroundColor: C.card, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: C.border, alignItems: 'center', marginTop: 8 },
  aiMessageBox: { backgroundColor: '#f5f3ff', borderWidth: 1, borderColor: '#ddd6fe', borderRadius: 14, padding: 14, marginTop: 8 },
  aiTitle: { fontSize: 13, fontWeight: '700', color: '#6d28d9', textAlign: 'right', marginBottom: 6 },
  aiBody: { fontSize: 12, color: '#4c1d95', textAlign: 'right', lineHeight: 20 },

  bottomNav: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 64, backgroundColor: '#ffffff', borderTopWidth: 1, borderTopColor: C.border, flexDirection: 'row-reverse', justifyContent: 'space-around', alignItems: 'center' },
  navItem: { alignItems: 'center', justifyContent: 'center' },
  navIcon: { fontSize: 18, color: '#94a3b8' },
  navText: { fontSize: 10, color: '#94a3b8', marginTop: 2, fontWeight: '600' },
  navActive: { transform: [{ scale: 1.15 }] },
  navActiveText: { color: C.primary, fontWeight: '700' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#ffffff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 },
  modalTitle: { fontSize: 15, fontWeight: '700', color: C.text, textAlign: 'right', marginBottom: 14 },
  modalInput: { borderWidth: 1, borderColor: C.border, borderRadius: 10, padding: 10, fontSize: 12, textAlign: 'right', marginBottom: 10, color: C.text },
  modalActions: { flexDirection: 'row-reverse', gap: 10, marginTop: 8 },
  mBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  mBtnConfirm: { backgroundColor: C.primary },
  mBtnCancel: { backgroundColor: '#f1f5f9' },
  mBtnTextConfirm: { color: '#ffffff', fontWeight: '700', fontSize: 12 },
  mBtnTextCancel: { color: C.sub, fontWeight: '600', fontSize: 12 },
});
