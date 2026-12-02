import React, {
  useState, useEffect, useRef,
} from 'react';

import {
  View, Text, ScrollView, Pressable,
  StyleSheet, Alert, Image, Linking,
  useWindowDimensions,
} from 'react-native';

import {SafeAreaView} from 'react-native-safe-area-context';
import {StatusBar} from 'expo-status-bar';
import {Ionicons} from '@expo/vector-icons';

import * as Crypto from 'expo-crypto';
import * as WebBrowser from 'expo-web-browser';

import {
  api, restoreSession, saveSession, clearSession,
} from '../lib/api';

import {
  C, Card, Button, Field, Label,
  Title, Photo, Loading, money, plain,
} from '../features/ui';

type Row = Record<string, any>;

type Tab = 'home' | 'services' | 'store' | 'chat' | 'account';

const TABS = [
  {id: 'home', title: 'خانه', icon: 'home-outline'},
  {id: 'services', title: 'خدمات', icon: 'grid-outline'},
  {id: 'store', title: 'فروشگاه', icon: 'bag-outline'},
  {id: 'chat', title: 'دستیار', icon: 'chatbubbles-outline'},
  {id: 'account', title: 'حساب من', icon: 'person-outline'},
] as const;

const digits = (value: string) =>
  value.replace(/[۰-۹]/g, c => String(c.charCodeAt(0)-1776))
       .replace(/[٠-٩]/g, c => String(c.charCodeAt(0)-1632));

export default function App() {
  const {width} = useWindowDimensions();

  const [tab, setTab] = useState<Tab>('home');
  const [screen, setScreen] = useState('');
  const [logged, setLogged] = useState(false);
  const [ready, setReady] = useState(false);

  const [busy, setBusy] = useState(false);
  const lock = useRef(false);

  const [error, setError] = useState('');
  const [data, setData] = useState<Row>({});
  const [detail, setDetail] = useState<Row>({});
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(0);

  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const [message, setMessage] = useState('');
  const [conversation, setConversation] = useState('');
  const [messages, setMessages] = useState<Row[]>([]);

  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentId, setPaymentId] = useState('');

  const depositKey = useRef({amount: '', key: ''});
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);

  async function run(task: () => Promise<void>) {
    if (lock.current) return;

    lock.current = true;
    setBusy(true);
    setError('');

    try {
      await task();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'خطای ارتباط'
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  useEffect(() => {
    restoreSession()
      .then(setLogged)
      .catch(() => setLogged(false))
      .finally(() => setReady(true));
  }, []);

  async function load(path: string, next: string) {
    const result = await api(path);
    setData(result);
    setScreen(next);
  }

  async function loadTab(next: Tab) {
    setTab(next);
    setScreen('');
    setDetail({});
    setData({});
    setSearch('');
    setCategory(0);

    if (next === 'home') {
      const result = await Promise.allSettled([
        api('services/'),
        api('packages/'),
        api('articles/'),
      ]);

      const value = (i: number) => {
        const item = result[i];
        return item.status === 'fulfilled' ? item.value : {};
      };

      setData({
        ...value(0), ...value(1), ...value(2)
      });

      if (result.some(item => item.status === 'rejected')) {
        setError('بخشی از اطلاعات در دسترس نیست.');
      }
    }

    if (next === 'services') setData(await api('services/'));
    if (next === 'store') setData(await api('products/'));

    if (next === 'chat' && logged) {
      setData(await api('chat/config/'));
    }

    if (next === 'account' && logged) {
      setData(await api('account/dashboard/'));
    }
  }

  useEffect(() => {
    if (ready) void run(() => loadTab('home'));
  }, [ready]);

  function navigate(next: Tab) {
    void run(() => loadTab(next));
    scroll.current?.scrollTo({y: 0, animated: false});
  }

  function open(path: string, next: string) {
    void run(() => load(path, next));
  }

  async function external(url: string) {
    if (!url || !/^https:\/\//i.test(url)) {
      throw new Error('آدرس معتبر نیست.');
    }
    await Linking.openURL(url);
  }

  async function checkPayment(id: string) {
    const result = await api(`finance/payments/${id}/`);

    const labels: Record<string, string> = {
      success: 'پرداخت و تسویه موفق',
      failed: 'پرداخت ناموفق',
      pending: 'در انتظار تایید بانک',
      processing: 'در حال پردازش',
      review: 'نیازمند بررسی پشتیبانی',
      test_success: 'پرداخت آزمایشی؛ بدون افزایش موجودی',
    };

    Alert.alert(
      'وضعیت پرداخت',
      labels[result.result] || 'وضعیت نامشخص'
    );
  }

  async function submitDeposit() {
    const normalized = digits(amount);

    if (!/^\d+$/.test(normalized) || Number(normalized) <= 0) {
      throw new Error('مبلغ معتبر وارد کنید.');
    }

    if (depositKey.current.amount !== normalized) {
      depositKey.current = {
        amount: normalized,
        key: Crypto.randomUUID(),
      };
    }

    const result = await api(
      'finance/deposit/',
      'POST',
      {amount: Number(normalized)},
      {'Idempotency-Key': depositKey.current.key}
    );

    setPaymentId(result.order_id);

    if (result.payment_url) {
      const url = result.payment_url;

      if (!/^https:\/\/gateway\.zibal\.ir\/start\/\d+$/.test(url)) {
        throw new Error('آدرس درگاه معتبر نیست.');
      }

      await WebBrowser.openBrowserAsync(url);
    }

    await checkPayment(result.order_id);
    await load('finance/wallet/', 'wallet');
  }

  function login() {
    return <Card>
      <Title>ورود به آقای خلاق</Title>
      <Label>با شماره موبایل وارد حساب خود شوید.</Label>

      <Field value={phone} onChangeText={setPhone}
        placeholder="09xxxxxxxxx" numeric />

      {otpSent && <Field
        value={code}
        onChangeText={setCode}
        placeholder="کد تایید"
        numeric
      />}

      <Button disabled={busy}
        title={otpSent ? 'تایید و ورود' : 'دریافت کد ورود'}
        onPress={() => void run(async () => {
          if (!otpSent) {
            await api('auth/send/', 'POST', {
              phone: digits(phone)
            });
            setOtpSent(true);
          } else {
            const result = await api(
              'auth/verify/', 'POST', {
                phone: digits(phone),
                code: digits(code),
                device_name: 'Aghaye Khalagh App',
              }
            );

            await saveSession(result);
            setLogged(true);
            setCode('');
            setOtpSent(false);
            setTab('account');
            await load('account/dashboard/', '');
          }
        })}
      />
      {otpSent && <Button secondary
        title="تغییر شماره"
        onPress={() => setOtpSent(false)} />}
    </Card>;
  }

  function serviceCard(item: Row) {
    return <Card key={item.id}>
      <Photo url={item.image} />
      <Title>{item.title}</Title>
      <Label>{plain(item.summary)}</Label>
      <Text style={styles.price}>
        {money(item.starting_price)}
      </Text>
      <Button title="مشاهده خدمات و پلن‌ها"
        onPress={() => {
          setDetail(item);
          setScreen('service');
        }} />
    </Card>;
  }

  function home() {
    return <>
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>
          کسب‌وکارت را خلاقانه توسعه بده
        </Text>
        <Text style={styles.heroText}>
          خدمات فناوری، طراحی سایت و دیجیتال مارکتینگ
        </Text>
        <Button title="مشاهده خدمات" secondary
          onPress={() => navigate('services')} />
      </View>

      <View style={styles.quickGrid}>
        {[
          ['خدمات', 'grid-outline', () => navigate('services')],
          ['پکیج‌ها', 'layers-outline', () => open('packages/', 'packages')],
          ['نمونه‌کارها', 'albums-outline', () => open('portfolio/', 'portfolio')],
          ['مجله', 'newspaper-outline', () => open('articles/', 'articles')],
          ['پشتیبانی', 'headset-outline', () => {
            if (logged) open('support/tickets/', 'tickets');
            else navigate('account');
          }],
          ['کیف پول', 'wallet-outline', () => {
            if (logged) open('finance/wallet/', 'wallet');
            else navigate('account');
          }],
        ].map(([name, icon, action]) =>
          <Pressable key={String(name)}
            style={styles.quick}
            onPress={action as () => void}>
            <Ionicons name={icon as any}
              size={26} color={C.blue} />
            <Text style={styles.quickLabel}>{name as string}</Text>
          </Pressable>
        )}
      </View>

      <Title>خدمات منتخب</Title>

      <ScrollView horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{gap: 10}}>
        {(data.services || []).filter(
          (item: Row) => item.is_featured
        ).map((item: Row) =>
          <Pressable key={item.id}
            style={[
              styles.square,
              {width: Math.max(92, (width - 58) / 3.5)}
            ]}
            onPress={() => {
              setDetail(item);
              setScreen('service');
            }}>
            {item.image?.startsWith('https://') ?
              <Image source={{uri: item.image}}
                style={{width: '100%', aspectRatio: 1}} /> :
              <Ionicons name="layers-outline"
                size={34} color={C.blue} />}
            <Text numberOfLines={2} style={styles.quickLabel}>
              {item.title}
            </Text>
          </Pressable>
        )}
      </ScrollView>

      <Title>جدیدترین مقالات</Title>

      {(data.articles || []).slice(0, 3).map((item: Row) =>
        <Card key={item.id}>
          <Photo url={item.image} />
          <Label>{item.title}</Label>
          <Button secondary title="مطالعه"
            onPress={() => open(
              `articles/${encodeURIComponent(item.slug)}/`,
              'article'
            )} />
        </Card>
      )}
    </>;
  }

  function services() {
    return <>
      <Title>خدمات آقای خلاق</Title>
      <Field value={search} onChangeText={setSearch}
        placeholder="جستجوی خدمات" />

      <ScrollView horizontal contentContainerStyle={{gap: 8}}>
        {[{id: 0, name: 'همه'}, ...(data.categories || [])]
          .map((item: Row) =>
            <Pressable key={item.id}
              onPress={() => setCategory(item.id)}
              style={[
                styles.chip,
                category === item.id && {
                  backgroundColor: '#DCEAFF'
                }
              ]}>
              <Label>{item.name}</Label>
            </Pressable>
          )}
      </ScrollView>

      {(data.services || []).filter((item: Row) =>
        (!category || item.category_id === category) &&
        item.title.includes(search)
      ).map(serviceCard)}
    </>;
  }

  function store() {
    return <>
      <Title>فروشگاه محصولات</Title>
      <Field value={search} onChangeText={setSearch}
        placeholder="جستجو در محصولات این صفحه" />

      {(data.products || []).filter((item: Row) =>
        item.name.includes(search)
      ).map((item: Row) =>
        <Card key={item.id}>
          <Photo url={item.image} />
          <Title>{item.name}</Title>
          <Label>{item.merchant}</Label>
          <Text style={styles.price}>{money(item.price)}</Text>
          <Button title="مشاهده در فروشگاه فروشنده"
            onPress={() => void run(
              () => external(item.purchase_url)
            )} />
        </Card>
      )}

      {data.has_next && <Button title="صفحه بعد"
        onPress={() => void run(async () => {
          setData(await api(
            `products/?page=${data.page + 1}`
          ));
        })} />}
    </>;
  }

  function chat() {
    if (!logged) return login();

    return <>
      <Title>دستیار هوشمند آقای خلاق</Title>
      <Card>
        <Label>
          {data.enabled === false
            ? 'دستیار فعلاً غیرفعال است.'
            : 'سوال خود را درباره خدمات و کسب‌وکار مطرح کنید.'}
        </Label>
        <Button secondary title="تاریخچه گفتگوها"
          onPress={() => open('chat/history/', 'history')} />
        <Button secondary title="گفتگوی جدید"
          onPress={() => {
            setConversation('');
            setMessages([]);
          }} />
      </Card>

      {messages.map((m, i) =>
        <View key={i} style={[
          styles.bubble,
          m.role === 'user' && styles.userBubble
        ]}>
          <Label>{m.content}</Label>
        </View>
      )}

      <Field value={message}
        onChangeText={setMessage}
        placeholder="پیام خود را بنویسید..."
        multiline />

      <Button title="ارسال پیام"
        disabled={busy || !message.trim() || data.enabled === false}
        onPress={() => void run(async () => {
          const text = message.trim();

          const result = await api('chat/message/', 'POST', {
            message: text,
            conversation_id: conversation || null,
          });

          setMessages(old => [
            ...old,
            {role: 'user', content: text},
            {role: 'assistant', content: result.answer},
          ]);

          setConversation(result.conversation_id);
          setMessage('');
          scroll.current?.scrollToEnd({animated: true});
        })} />
    </>;
  }

  function account() {
    if (!logged) return login();

    return <>
      <Card>
        <Title>
          {data.customer?.first_name || 'حساب کاربری'}
        </Title>
        <Label>مدیریت خدمات، سفارش‌ها و پرداخت‌ها</Label>
      </Card>

      <View style={styles.quickGrid}>
        {[
          ['سفارش‌ها', data.statistics?.total_orders],
          ['در حال انجام', data.statistics?.in_progress],
          ['تکمیل‌شده', data.statistics?.completed],
        ].map(([name, number]) =>
          <View key={name} style={styles.quick}>
            <Text style={styles.price}>
              {Number(number || 0).toLocaleString('fa-IR')}
            </Text>
            <Label>{name}</Label>
          </View>
        )}
      </View>

      <Card>
        <Button title="اطلاعات حساب"
          onPress={() => open('account/profile/', 'profile')} />
        <Button title="سفارش‌ها و پروژه‌ها"
          onPress={() => open('account/orders/', 'orders')} />
        <Button title="کیف پول"
          onPress={() => open('finance/wallet/', 'wallet')} />
        <Button title="پشتیبانی"
          onPress={() => open('support/tickets/', 'tickets')} />
        <Button title="اعلان‌ها"
          onPress={() => open('notifications/', 'notifications')} />
        <Button secondary title="خروج از حساب"
          onPress={() => void run(async () => {
            await api('auth/logout/', 'POST');
            await clearSession();
            setLogged(false);
            setData({});
            setDetail({});
            setConversation('');
            setMessages([]);
            setPaymentId('');
            depositKey.current = {amount: '', key: ''};
          })} />
      </Card>
    </>;
  }

  function secondaryScreen() {
    switch (screen) {
      case 'service':
        return <Card>
          <Photo url={detail.image} />
          <Title>{detail.title}</Title>
          <Label>{plain(detail.description)}</Label>

          {(detail.plans || []).map((p: Row) =>
            <Card key={p.id}>
              <Title>{p.title}</Title>
              <Label>{plain(p.features)}</Label>
              <Text style={styles.price}>
                {p.billing_type === 'quote'
                  ? 'نیازمند استعلام'
                  : money(Number(p.price) + Number(p.setup_fee || 0))}
              </Text>
              <Button title="درخواست مشاوره"
                onPress={() => {
                  setSubject(detail.title + ' - ' + p.title);
                  if (logged) setScreen('ticket-new');
                  else navigate('account');
                }} />
            </Card>
          )}
        </Card>;

      case 'packages':
        return (data.packages || []).map((p: Row) =>
          <Card key={p.id}>
            <Photo url={p.image} />
            <Title>{p.title}</Title>
            <Label>{plain(p.description || p.summary)}</Label>
            <Text style={styles.price}>
              {p.requires_quote
                ? 'نیازمند استعلام'
                : money(p.final_price)}
            </Text>
          </Card>
        );

      case 'portfolio':
        return (data.portfolios || data.projects || []).map((p: Row, i: number) =>
          <Card key={p.id || i}>
            <Photo url={p.image} />
            <Title>{p.title}</Title>
            <Label>{plain(p.description)}</Label>
          </Card>
        );

      case 'articles':
        return <>
          {(data.articles || []).map((p: Row) =>
            <Card key={p.id}>
              <Photo url={p.image} />
              <Title>{p.title}</Title>
              <Label>{plain(p.excerpt)}</Label>
              <Button title="مطالعه مقاله"
                onPress={() => open(
                  `articles/${encodeURIComponent(p.slug)}/`,
                  'article'
                )} />
            </Card>
          )}
          {data.has_next && <Button title="صفحه بعد"
            onPress={() => open(
              `articles/?page=${data.page + 1}`, 'articles'
            )} />}
        </>;

      case 'article':
        return <Card>
          <Photo url={data.image} />
          <Title>{data.title}</Title>
          <Label>{plain(data.content)}</Label>
        </Card>;

      case 'profile':
        return <Card>
          <Title>اطلاعات شخصی</Title>
          {[
            ['first_name', 'نام'],
            ['last_name', 'نام خانوادگی'],
            ['email', 'ایمیل'],
          ].map(([key, label]) =>
            <Field key={key}
              value={String(data[key] || '')}
              placeholder={label}
              onChangeText={value =>
                setData(old => ({...old, [key]: value}))
              } />
          )}
          <Label>{data.phone}</Label>
          <Button title="ذخیره اطلاعات"
            onPress={() => void run(async () => {
              setData(await api('account/profile/', 'PATCH', {
                first_name: data.first_name,
                last_name: data.last_name,
                email: data.email,
              }));
              Alert.alert('اطلاعات ذخیره شد');
            })} />
        </Card>;

      case 'orders':
        return <>
          {!data.orders?.length && <Label>سفارشی ثبت نشده است.</Label>}
          {(data.orders || []).map((p: Row) =>
            <Card key={p.id}>
              <Title>{p.service}</Title>
              <Label>{p.status_label} | {p.payment_status_label}</Label>
              <Label>{money(p.amount)}</Label>
              <Button title="جزئیات پروژه"
                onPress={() => open(
                  `account/orders/${p.id}/`, 'order'
                )} />
            </Card>
          )}
          {data.has_next && <Button title="صفحه بعد"
            onPress={() => open(
              `account/orders/?page=${data.page + 1}`, 'orders'
            )} />}
        </>;

      case 'order':
        return <Card>
          <Title>{data.service}</Title>
          <Label>{data.plan}</Label>
          <Label>{plain(data.description)}</Label>
          <Label>{data.status_label} | {data.payment_status_label}</Label>

          {data.project && <>
            <Label>پیشرفت پروژه: {data.project.progress}٪</Label>
            <View style={styles.progress}>
              <View style={{
                height: 9,
                backgroundColor: C.green,
                width: `${Math.max(0, Math.min(100, Number(data.project.progress)))}%`
              }} />
            </View>
          </>}

          {(data.updates || []).map((p: Row) =>
            <Card key={p.id}>
              <Title>{p.title}</Title>
              <Label>{plain(p.description)}</Label>
            </Card>
          )}

          {data.delivery && <Label>
            {plain(data.delivery.description)}
          </Label>}

          <Label>مبلغ سفارش: {money(data.amount)}</Label>
          <Label>تایید قرارداد و پرداخت سفارش پس از تکمیل زیرساخت عملیاتی فعال می‌شود.</Label>
        </Card>;

      case 'wallet':
        return <Card>
          <Label>موجودی کیف پول</Label>
          <Title>{money(data.balance)}</Title>

          {data.sandbox && <Label>درگاه در حالت آزمایشی است.</Label>}

          <Field value={amount} onChangeText={setAmount}
            placeholder="مبلغ شارژ به تومان" numeric />

          <Button title="شارژ کیف پول"
            disabled={busy || !data.gateway_enabled}
            onPress={() => void run(submitDeposit)} />

          {paymentId && <Button secondary
            title="بررسی وضعیت آخرین پرداخت"
            onPress={() => void run(
              () => checkPayment(paymentId)
            )} />}

          <Title>تراکنش‌ها</Title>

          {(data.transactions || []).map((p: Row) =>
            <Card key={p.order_id}>
              <Label>{money(p.amount)}</Label>
              <Label>{p.status_label}</Label>
            </Card>
          )}
        </Card>;

      case 'history':
        return (data.conversations || []).map((p: Row) =>
          <Card key={p.id}>
            <Title>{p.title}</Title>
            <Button title="ادامه گفتگو"
              onPress={() => void run(async () => {
                const result = await api(
                  `chat/history/${p.id}/`
                );
                setMessages(result.messages);
                setConversation(p.id);
                await loadTab('chat');
              })} />
          </Card>
        );

      case 'tickets':
        return <>
          <Button title="ثبت تیکت جدید"
            onPress={() => {
              setSubject('');
              setDescription('');
              setScreen('ticket-new');
            }} />

          {(data.tickets || []).map((p: Row) =>
            <Card key={p.id}>
              <Title>{p.subject}</Title>
              <Label>{p.tracking_code} | {p.status_label}</Label>
              <Button title="مشاهده پاسخ‌ها"
                onPress={() => open(
                  `support/tickets/${p.id}/`, 'ticket'
                )} />
            </Card>
          )}
        </>;

      case 'ticket-new':
        return <Card>
          <Title>درخواست پشتیبانی</Title>
          <Field value={subject} onChangeText={setSubject}
            placeholder="موضوع درخواست" />
          <Field value={description}
            onChangeText={setDescription}
            placeholder="شرح درخواست" multiline />
          <Button title="ثبت درخواست" disabled={busy}
            onPress={() => void run(async () => {
              await api('support/tickets/', 'POST', {
                subject, description, category: 'other'
              });
              setSubject('');
              setDescription('');
              await load('support/tickets/', 'tickets');
            })} />
        </Card>;

      case 'ticket':
        return <Card>
          <Title>{data.ticket?.subject}</Title>
          <Label>{data.ticket?.status_label}</Label>

          {(data.messages || []).map((p: Row) =>
            <Card key={p.id}>
              <Label>
                {p.is_staff_reply ? 'کارشناس' : 'شما'}
              </Label>
              <Label>{p.content}</Label>
            </Card>
          )}

          {data.ticket?.status !== 'closed' && <>
            <Field value={message} onChangeText={setMessage}
              placeholder="متن پاسخ" multiline />
            <Button title="ارسال پاسخ" disabled={busy}
              onPress={() => void run(async () => {
                const id = data.ticket.id;
                await api(
                  `support/tickets/${id}/reply/`,
                  'POST', {content: message}
                );
                setMessage('');
                await load(`support/tickets/${id}/`, 'ticket');
              })} />
          </>}
        </Card>;

      case 'notifications':
        return <>
          <Title>اعلان‌ها ({data.unread_count || 0})</Title>
          <Button secondary title="خواندن همه"
            onPress={() => void run(async () => {
              await api('notifications/read-all/', 'POST');
              await load('notifications/', 'notifications');
            })} />

          {(data.notifications || []).map((p: Row) =>
            <Card key={p.id}>
              <Title>{p.title}</Title>
              <Label>{p.body}</Label>
              {!p.read_at && <Button secondary title="علامت‌گذاری خوانده‌شده"
                onPress={() => void run(async () => {
                  await api(
                    `notifications/${p.id}/read/`, 'POST'
                  );
                  await load('notifications/', 'notifications');
                })} />}
            </Card>
          )}
        </>;

      default:
        return null;
    }
  }

  const pages = {
    home, services, store, chat, account
  };

  return <SafeAreaView style={styles.safe}>
    <StatusBar style="dark" />

    <View style={styles.header}>
      <Pressable onPress={() =>
        logged
          ? open('notifications/', 'notifications')
          : navigate('account')
      }>
        <Ionicons name="notifications-outline"
          size={25} color={C.navy} />
      </Pressable>

      <Text style={styles.brand}>آقای خلاق</Text>

      <Image
        source={require('../../assets/brand/logo.png')}
        style={{width: 42, height: 42, borderRadius: 12}}
      />
    </View>

    {!ready ? <Loading /> :
      <ScrollView ref={scroll}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}>

        {!!screen && <Button secondary title="بازگشت"
          onPress={() => navigate(tab)} />}

        {!!error && <View style={styles.error}>
          <Label>{error}</Label>
          <Button secondary title="بستن پیام"
            onPress={() => setError('')} />
        </View>}

        {busy && <Loading />}

        {screen ? secondaryScreen() : pages[tab]()}

      </ScrollView>
    }

    <View style={styles.nav}>
      {[...TABS].reverse().map(item =>
        <Pressable key={item.id}
          disabled={busy}
          style={styles.navItem}
          onPress={() => navigate(item.id)}>
          <Ionicons name={item.icon}
            size={24}
            color={tab === item.id ? C.blue : C.muted} />
          <Text style={{
            fontSize: 11,
            color: tab === item.id ? C.blue : C.muted,
            fontWeight: tab === item.id ? '700' : '400',
          }}>{item.title}</Text>
        </Pressable>
      )}
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: C.bg},
  header: {
    height: 66,
    backgroundColor: C.white,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderColor: C.border,
  },
  brand: {
    fontSize: 23,
    fontWeight: '900',
    color: C.navy,
  },
  content: {
    padding: 16,
    gap: 12,
    paddingBottom: 30,
  },
  hero: {
    padding: 24,
    borderRadius: 24,
    backgroundColor: C.blue,
    gap: 15,
  },
  heroTitle: {
    fontSize: 25,
    lineHeight: 40,
    fontWeight: '900',
    textAlign: 'right',
    color: C.white,
  },
  heroText: {
    color: '#DFEBFF',
    lineHeight: 27,
    textAlign: 'right',
    fontSize: 14,
  },
  quickGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  quick: {
    width: '31.5%',
    minHeight: 90,
    backgroundColor: C.white,
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    gap: 8,
  },
  quickLabel: {
    color: C.navy,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    padding: 5,
  },
  square: {
    backgroundColor: C.white,
    borderRadius: 15,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.border,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    backgroundColor: C.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
  },
  price: {
    fontSize: 17,
    fontWeight: '800',
    color: C.blue,
    textAlign: 'right',
  },
  progress: {
    height: 9,
    backgroundColor: C.border,
    borderRadius: 9,
    overflow: 'hidden',
  },
  bubble: {
    borderRadius: 18,
    backgroundColor: C.white,
    padding: 15,
    marginRight: 20,
  },
  userBubble: {
    backgroundColor: '#DFEAFF',
    marginRight: 0,
    marginLeft: 20,
  },
  error: {
    backgroundColor: '#FEECEC',
    padding: 15,
    borderRadius: 15,
  },
  nav: {
    flexDirection: 'row',
    backgroundColor: C.white,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: C.border,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
  },
});
