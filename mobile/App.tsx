import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { DarkTheme, NavigationContainer } from "@react-navigation/native";
import { StripeProvider, useStripe } from "@stripe/stripe-react-native";
import { StatusBar } from "expo-status-bar";
import { PropsWithChildren, useEffect, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { apiRequest, colors } from "./src/config";
import { MobileUser, useMobileSession } from "./src/session";
import { create } from "zustand";

type SearchState = {
  from: string;
  to: string;
  date: string;
  flightId: string | null;
  bookingId: string | null;
  setFrom: (value: string) => void;
  setTo: (value: string) => void;
  setDate: (value: string) => void;
  setFlightId: (value: string) => void;
  setBookingId: (value: string) => void;
};
const useSearch = create<SearchState>((set) => ({
  from: "New York (JFK)",
  to: "London (LHR)",
  date: new Date(Date.now() + 86_400_000).toISOString().slice(0, 10),
  flightId: null,
  bookingId: null,
  setFrom: (from) => set({ from }),
  setTo: (to) => set({ to }),
  setDate: (date) => set({ date }),
  setFlightId: (flightId) => set({ flightId }),
  setBookingId: (bookingId) => set({ bookingId }),
}));

type NavigationProps = { navigation: { navigate: (screen: string) => void } };
type Flight = {
  id: string;
  flightNumber: string;
  departureAt: string;
  arrivalAt: string;
  durationMinutes: number;
  price: number;
  currency: string;
  status: string;
  airline: { name: string };
  departureAirport: { city: string; iataCode: string };
  arrivalAirport: { city: string; iataCode: string };
};
const Tab = createBottomTabNavigator();
const inputStyle = {
  color: colors.text,
  borderColor: colors.border,
  borderWidth: 1,
  borderRadius: 10,
  padding: 13,
  marginTop: 9,
};

function Page({ children }: PropsWithChildren) {
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}><ScrollView contentContainerStyle={{ padding: 22, paddingBottom: 36 }}>{children}</ScrollView></SafeAreaView>;
}

function Eyebrow({ children }: PropsWithChildren) {
  return <Text style={{ color: "#D9BA54", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", marginBottom: 9 }}>{children}</Text>;
}

function PrimaryButton({ title, onPress, disabled = false }: { title: string; onPress: () => void; disabled?: boolean }) {
  return <Pressable onPress={onPress} disabled={disabled} style={{ backgroundColor: colors.gold, borderRadius: 11, alignItems: "center", padding: 15, marginTop: 18, opacity: disabled ? 0.55 : 1 }}><Text style={{ color: "#111", fontWeight: "700" }}>{title}</Text></Pressable>;
}

function HomeScreen({ navigation }: NavigationProps) {
  const search = useSearch();
  return <Page>
    <Text style={{ color: "#E8CC73", fontSize: 13, letterSpacing: 4, marginTop: 16 }}>VIHAGA</Text>
    <Text style={{ color: colors.text, fontSize: 42, fontFamily: "Georgia", lineHeight: 50, marginTop: 29 }}>The world,{`\n`}beautifully within reach.</Text>
    <Text style={{ color: colors.muted, fontSize: 14, lineHeight: 23, marginTop: 13 }}>Thoughtful journeys for everywhere you want to be.</Text>
    <View style={{ backgroundColor: colors.panel, borderColor: colors.border, borderWidth: 1, borderRadius: 19, padding: 17, marginTop: 30 }}>
      <Eyebrow>Where to next</Eyebrow>
      <Text style={{ color: colors.muted, fontSize: 11, marginTop: 11 }}>FROM</Text>
      <TextInput value={search.from} onChangeText={search.setFrom} placeholderTextColor={colors.muted} style={{ color: colors.text, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: colors.border }} />
      <Text style={{ color: colors.muted, fontSize: 11, marginTop: 13 }}>TO</Text>
      <TextInput value={search.to} onChangeText={search.setTo} placeholderTextColor={colors.muted} style={{ color: colors.text, paddingVertical: 9 }} />
      <PrimaryButton title="Find your flight  →" onPress={() => navigation.navigate("Flight Search")} />
    </View>
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 33, marginBottom: 14 }}><Text style={{ color: colors.text, fontFamily: "Georgia", fontSize: 23 }}>Somewhere wonderful</Text><Text onPress={() => navigation.navigate("Explore")} style={{ color: "#E8CC73", fontSize: 12 }}>See all</Text></View>
    {[
      ["Kyoto, Japan", "Culture & calm", "From $840"],
      ["Amalfi Coast, Italy", "A slower kind of summer", "From $1,120"],
      ["Marrakech, Morocco", "A world apart", "From $690"],
    ].map(([place, note, price]) => <View key={place} style={{ backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 17, marginBottom: 10 }}><Text style={{ color: "#E8CC73", fontSize: 10, letterSpacing: 1 }}>{note.toUpperCase()}</Text><Text style={{ color: colors.text, fontSize: 19, fontFamily: "Georgia", marginTop: 8 }}>{place}</Text><Text style={{ color: colors.muted, fontSize: 12, marginTop: 6 }}>{price}</Text></View>)}
  </Page>;
}

function ExploreScreen() {
  return <Page><Eyebrow>Discover</Eyebrow><Text style={{ color: colors.text, fontFamily: "Georgia", fontSize: 36 }}>Go a little further.</Text><Text style={{ color: colors.muted, marginTop: 9, lineHeight: 22 }}>Places worth taking the long way around for.</Text>
    {["Kyoto · Japan", "Lisbon · Portugal", "Maldives · Indian Ocean", "Marrakech · Morocco", "Reykjavik · Iceland"].map((item, index) => <View key={item} style={{ backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 18, marginTop: 13 }}><Text style={{ color: "#D9BA54", fontSize: 10 }}>0{index + 1}  /  VIHAGA EDIT</Text><Text style={{ color: colors.text, fontSize: 18, marginTop: 8 }}>{item}</Text></View>)}
  </Page>;
}

function FlightSearchScreen({ navigation }: NavigationProps) {
  const search = useSearch();
  const [flights, setFlights] = useState<Flight[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const from = search.from.match(/\(([A-Za-z]{3})\)/)?.[1]?.toUpperCase() ?? search.from.trim().toUpperCase();
  const to = search.to.match(/\(([A-Za-z]{3})\)/)?.[1]?.toUpperCase() ?? search.to.trim().toUpperCase();

  async function findFlights() {
    setBusy(true);
    setError("");
    setFlights([]);
    try {
      const query = new URLSearchParams({ from, to, depart: search.date });
      const result = await apiRequest<{ flights: Flight[] }>(`/flights?${query}`);
      setFlights(result.flights);
      if (!result.flights.length) setError("No flights are available for this route and date.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to search flights.");
    } finally {
      setBusy(false);
    }
  }

  return <Page><Eyebrow>Your journey, taking shape</Eyebrow><Text style={{ color: colors.text, fontFamily: "Georgia", fontSize: 34 }}>Find your flight.</Text>
    <Text style={{ color: colors.muted, fontSize: 11, marginTop: 19 }}>FROM</Text><TextInput value={search.from} onChangeText={search.setFrom} placeholderTextColor={colors.muted} style={{ color: colors.text, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: colors.border }} />
    <Text style={{ color: colors.muted, fontSize: 11, marginTop: 13 }}>TO</Text><TextInput value={search.to} onChangeText={search.setTo} placeholderTextColor={colors.muted} style={{ color: colors.text, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: colors.border }} />
    <Text style={{ color: colors.muted, fontSize: 11, marginTop: 13 }}>DEPARTURE DATE</Text><TextInput value={search.date} onChangeText={search.setDate} placeholder="YYYY-MM-DD" placeholderTextColor={colors.muted} style={{ color: colors.text, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: colors.border }} />
    <PrimaryButton title={busy ? "Finding flights…" : "Search flights"} disabled={busy} onPress={() => void findFlights()} />
    {error ? <Text style={{ color: colors.muted, marginTop: 13 }}>{error}</Text> : null}
    {flights.map((flight) => <Pressable key={flight.id} onPress={() => { search.setFlightId(flight.id); navigation.navigate("Booking Flow"); }} style={{ backgroundColor: colors.panel, borderColor: colors.border, borderWidth: 1, borderRadius: 14, padding: 16, marginTop: 12 }}>
      <Text style={{ color: "#E8CC73", fontSize: 10 }}>{flight.airline.name} · {flight.flightNumber}</Text><Text style={{ color: colors.text, fontSize: 19, marginTop: 8 }}>{flight.departureAirport.iataCode} → {flight.arrivalAirport.iataCode}</Text>
      <Text style={{ color: colors.muted, fontSize: 11, marginTop: 5 }}>{new Date(flight.departureAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · {Math.floor(flight.durationMinutes / 60)}h {flight.durationMinutes % 60}m</Text>
      <Text style={{ color: "#E8CC73", fontSize: 15, marginTop: 9 }}>{new Intl.NumberFormat(undefined, { style: "currency", currency: flight.currency }).format(flight.price / 100)}</Text>
    </Pressable>)}
  </Page>;
}

function BookingFlowScreen({ navigation }: NavigationProps) {
  const flightId = useSearch((state) => state.flightId);
  const setBookingId = useSearch((state) => state.setBookingId);
  const token = useMobileSession((state) => state.accessToken);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function reserve() {
    if (!token) { navigation.navigate("Sign in"); return; }
    if (!flightId) { setError("Search and select a flight first."); return; }
    setBusy(true);
    setError("");
    try {
      const result = await apiRequest<{ booking: { id: string } }>("/bookings", { method: "POST", body: JSON.stringify({ flightId, passengers: [{ firstName, lastName }] }) });
      setBookingId(result.booking.id);
      navigation.navigate("Payments");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to create your booking.");
    } finally {
      setBusy(false);
    }
  }

  return <Page><Eyebrow>Traveler details</Eyebrow><Text style={{ color: colors.text, fontFamily: "Georgia", fontSize: 34 }}>Who’s coming along?</Text>
    <TextInput value={firstName} onChangeText={setFirstName} placeholder="First name" placeholderTextColor={colors.muted} autoComplete="given-name" style={inputStyle} />
    <TextInput value={lastName} onChangeText={setLastName} placeholder="Last name" placeholderTextColor={colors.muted} autoComplete="family-name" style={inputStyle} />
    {error ? <Text style={{ color: "#ff8585", marginTop: 13 }}>{error}</Text> : null}
    <PrimaryButton title={busy ? "Securing your booking…" : "Continue to payment"} disabled={busy || !firstName || !lastName} onPress={() => void reserve()} />
  </Page>;
}

function PaymentSheetContent() {
  const bookingId = useSearch((state) => state.bookingId);
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function pay() {
    if (!bookingId) { setError("Create a booking before continuing."); return; }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const { clientSecret } = await apiRequest<{ clientSecret: string }>("/payments/intent", { method: "POST", body: JSON.stringify({ bookingId }) });
      const initialized = await initPaymentSheet({ paymentIntentClientSecret: clientSecret, merchantDisplayName: "VIHAGA" });
      if (initialized.error) throw new Error(initialized.error.message);
      const result = await presentPaymentSheet();
      if (result.error) {
        if (result.error.code !== "Canceled") throw new Error(result.error.message);
        return;
      }
      setMessage("Payment submitted. Your confirmed itinerary will appear in My trips shortly.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to prepare payment.");
    } finally {
      setBusy(false);
    }
  }

  return <Page><Eyebrow>Secure checkout</Eyebrow><Text style={{ color: colors.text, fontFamily: "Georgia", fontSize: 34 }}>Your journey, secured.</Text>
    <View style={{ borderColor: colors.border, borderWidth: 1, borderRadius: 14, padding: 17, marginTop: 20 }}><Text style={{ color: colors.muted, fontSize: 12 }}>Card payments are protected by Stripe.</Text><PrimaryButton title={busy ? "Preparing secure checkout…" : "Pay securely"} disabled={busy} onPress={() => void pay()} />
      {message ? <Text style={{ color: "#a7e7c1", fontSize: 12, lineHeight: 19, marginTop: 13 }}>{message}</Text> : null}{error ? <Text accessibilityRole="alert" style={{ color: "#ff8585", fontSize: 12, marginTop: 13 }}>{error}</Text> : null}
    </View>
  </Page>;
}

function PaymentsScreen() {
  const publishableKey = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY;
  if (!publishableKey) return <Page><Eyebrow>Secure checkout</Eyebrow><Text style={{ color: colors.text, fontFamily: "Georgia", fontSize: 34 }}>Your journey, secured.</Text><Text style={{ color: colors.muted, fontSize: 13, lineHeight: 21, marginTop: 14 }}>Set EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY to enable secure card checkout.</Text></Page>;
  return <StripeProvider publishableKey={publishableKey}><PaymentSheetContent /></StripeProvider>;
}

function TripsScreen({ navigation }: NavigationProps) {
  const accessToken = useMobileSession((state) => state.accessToken);
  const [bookings, setBookings] = useState<{ id: string; reference: string; status: string; tickets: { flight: { id: string; flightNumber: string; departureAirport: { city: string }; arrivalAirport: { city: string }; departureAt: string } }[] }[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    if (accessToken) apiRequest<{ bookings: typeof bookings }>("/bookings").then((result) => setBookings(result.bookings)).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Unable to load trips."));
  }, [accessToken]);
  return <Page><Eyebrow>Your journeys</Eyebrow><Text style={{ color: colors.text, fontFamily: "Georgia", fontSize: 36 }}>My trips.</Text>
    {!accessToken && <Text style={{ color: colors.muted, marginTop: 12 }}>Sign in to find your bookings here.</Text>}
    {error ? <Text style={{ color: "#ff8585", marginTop: 14 }}>{error}</Text> : null}
    {accessToken && bookings.length === 0 && !error ? <View style={{ alignItems: "center", paddingVertical: 65 }}><Text style={{ color: "#D9BA54", fontSize: 30 }}>✧</Text><Text style={{ color: colors.text, fontSize: 18, marginTop: 12 }}>Your next story starts here.</Text></View> : null}
    {bookings.map((booking) => <View key={booking.id} style={{ backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 17, marginTop: 13 }}><Text style={{ color: "#E8CC73", fontSize: 10 }}>BOOKING · {booking.reference} · {booking.status}</Text>
      {booking.tickets.map((ticket) => <View key={ticket.flight.id} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 10 }}><Text style={{ color: colors.text, flex: 1, fontSize: 13 }}>{ticket.flight.departureAirport.city} → {ticket.flight.arrivalAirport.city} · {new Date(ticket.flight.departureAt).toLocaleDateString()}</Text><Text onPress={() => { useSearch.getState().setFlightId(ticket.flight.id); navigation.navigate("Flight Tracking"); }} style={{ color: "#E8CC73", fontSize: 11 }}>Track</Text></View>)}
    </View>)}
  </Page>;
}

function TrackingScreen() {
  const [flightNumber, setFlightNumber] = useState("");
  const [flight, setFlight] = useState<Flight | null>(null);
  const [error, setError] = useState("");
  async function track() {
    setError("");
    setFlight(null);
    try {
      const result = await apiRequest<{ flight: Flight }>(`/flights/track/${encodeURIComponent(flightNumber.trim())}`);
      setFlight(result.flight);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to find that flight.");
    }
  }
  return <Page><Eyebrow>Know before you go</Eyebrow><Text style={{ color: colors.text, fontFamily: "Georgia", fontSize: 34 }}>Your flight, in view.</Text><TextInput value={flightNumber} onChangeText={setFlightNumber} placeholder="Flight number, e.g. VH101" placeholderTextColor={colors.muted} autoCapitalize="characters" style={inputStyle} /><PrimaryButton title="Check flight" onPress={() => void track()} />{error ? <Text style={{ color: colors.muted, marginTop: 12 }}>{error}</Text> : null}{flight && <View style={{ backgroundColor: colors.panel, borderColor: colors.border, borderWidth: 1, borderRadius: 14, padding: 18, marginTop: 18 }}><Text style={{ color: "#E8CC73", fontSize: 11 }}>{flight.airline.name} · {flight.flightNumber} · {flight.status}</Text><Text style={{ color: colors.text, fontSize: 20, marginTop: 12 }}>{flight.departureAirport.city} → {flight.arrivalAirport.city}</Text><Text style={{ color: colors.muted, fontSize: 12, marginTop: 7 }}>{new Date(flight.departureAt).toLocaleString()}</Text></View>}</Page>;
}

function RewardsScreen() {
  const accessToken = useMobileSession((state) => state.accessToken);
  const [account, setAccount] = useState<{ miles: number; tier: string; memberNumber: string } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (accessToken) apiRequest<{ account: typeof account }>("/loyalty").then((result) => setAccount(result.account)).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Unable to load rewards."));
  }, [accessToken]);
  async function join() {
    try { const result = await apiRequest<{ account: NonNullable<typeof account> }>("/loyalty", { method: "POST", body: JSON.stringify({}) }); setAccount(result.account); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to join the rewards program."); }
  }
  return <Page><Eyebrow>The finer things</Eyebrow><Text style={{ color: colors.text, fontFamily: "Georgia", fontSize: 36 }}>A little more rewarding.</Text>
    <View style={{ backgroundColor: "#15182a", borderColor: "#B99A3A", borderWidth: 1, borderRadius: 18, padding: 22, marginTop: 23 }}><Text style={{ color: "#E8CC73", letterSpacing: 3, fontSize: 11 }}>VIHAGA  /  JOURNEYS</Text><Text style={{ color: colors.text, fontFamily: "Georgia", fontSize: 25, marginTop: 35 }}>{account ? `${account.tier} member` : "Your next horizon awaits."}</Text><Text style={{ color: colors.muted, fontSize: 12, marginTop: 9 }}>{account ? account.memberNumber : "Earn miles toward your next horizon."}</Text><Text style={{ color: "#E8CC73", fontSize: 13, marginTop: 25 }}>{account ? `${account.miles.toLocaleString()} MILES` : "JOIN VIHAGA JOURNEYS"}</Text></View>
    {accessToken && !account && <PrimaryButton title="Join VIHAGA Journeys" onPress={() => void join()} />}
    {!accessToken && <Text style={{ color: colors.muted, marginTop: 16 }}>Sign in to join the rewards program.</Text>}
    {error ? <Text style={{ color: "#ff8585", marginTop: 12 }}>{error}</Text> : null}
  </Page>;
}

function SignInScreen({ navigation }: NavigationProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const setSession = useMobileSession((state) => state.setSession);
  async function signIn() {
    setBusy(true);
    setError("");
    try {
      const result = await apiRequest<{ user: MobileUser; session: { accessToken: string; refreshToken: string } }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      setSession(result.session.accessToken, result.session.refreshToken, result.user);
      navigation.navigate("Profile");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }
  return <Page><Eyebrow>Welcome back</Eyebrow><Text style={{ color: colors.text, fontFamily: "Georgia", fontSize: 36 }}>Your next journey awaits.</Text>
    <TextInput value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" placeholder="Email address" placeholderTextColor={colors.muted} style={inputStyle} />
    <TextInput value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" placeholder="Password" placeholderTextColor={colors.muted} style={inputStyle} />
    {error ? <Text accessibilityRole="alert" style={{ color: "#ff8585", marginTop: 14, fontSize: 12 }}>{error}</Text> : null}
    <PrimaryButton title={busy ? "Signing in…" : "Continue"} disabled={busy || !email || !password} onPress={() => void signIn()} />
    <Text onPress={() => navigation.navigate("Sign up")} style={{ color: "#E8CC73", fontSize: 12, marginTop: 18, textAlign: "center" }}>New to VIHAGA? Create an account.</Text>
  </Page>;
}

function SignUpScreen({ navigation }: NavigationProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const setSession = useMobileSession((state) => state.setSession);
  const fields: { value: string; setter: (value: string) => void; label: string; secure?: boolean }[] = [
    { value: firstName, setter: setFirstName, label: "First name" },
    { value: lastName, setter: setLastName, label: "Last name" },
    { value: email, setter: setEmail, label: "Email address" },
    { value: password, setter: setPassword, label: "Password · 12+ characters", secure: true },
  ];
  async function signUp() {
    setBusy(true);
    setError("");
    try {
      const result = await apiRequest<{ user: MobileUser; session: { accessToken: string; refreshToken: string } }>("/auth/register", { method: "POST", body: JSON.stringify({ firstName, lastName, email, password }) });
      setSession(result.session.accessToken, result.session.refreshToken, result.user);
      navigation.navigate("Profile");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to create your account.");
    } finally {
      setBusy(false);
    }
  }
  return <Page><Eyebrow>A world is waiting</Eyebrow><Text style={{ color: colors.text, fontFamily: "Georgia", fontSize: 34 }}>Your next story starts here.</Text>
    {fields.map(({ value, setter, label, secure }) => <TextInput key={label} value={value} onChangeText={setter} placeholder={label} placeholderTextColor={colors.muted} autoCapitalize="none" secureTextEntry={secure} style={inputStyle} />)}
    {error ? <Text accessibilityRole="alert" style={{ color: "#ff8585", marginTop: 13 }}>{error}</Text> : null}
    <PrimaryButton title={busy ? "Creating account…" : "Create account"} disabled={busy || !email || !password || !firstName || !lastName} onPress={() => void signUp()} />
  </Page>;
}

function ProfileScreen({ navigation }: NavigationProps) {
  const user = useMobileSession((state) => state.user);
  const accessToken = useMobileSession((state) => state.accessToken);
  const refreshToken = useMobileSession((state) => state.refreshToken);
  const clearSession = useMobileSession((state) => state.clearSession);
  async function signOut() {
    if (refreshToken) {
      try { await apiRequest("/auth/logout", { method: "POST", body: JSON.stringify({ refreshToken }) }); }
      catch (reason) { console.error("Could not revoke the mobile session", reason); }
    }
    clearSession();
  }
  return <Page><Eyebrow>A little about you</Eyebrow><Text style={{ color: colors.text, fontFamily: "Georgia", fontSize: 36 }}>Your profile.</Text>
    <View style={{ backgroundColor: colors.panel, borderColor: colors.border, borderWidth: 1, borderRadius: 16, padding: 19, marginTop: 23 }}><Text style={{ color: "#E8CC73", fontSize: 12 }}>{user ? "YOUR VIHAGA ACCOUNT" : "WELCOME TO VIHAGA"}</Text><Text style={{ color: colors.text, fontSize: 17, marginTop: 8 }}>{user ? `${user.firstName} ${user.lastName}` : "Your personal journey, together."}</Text><Text style={{ color: colors.muted, fontSize: 12, marginTop: 8 }}>{user ? user.email : "Sign in to find your bookings, saved travelers, and rewards in one place."}</Text>
      {user && accessToken ? <Pressable onPress={() => void signOut()} style={{ alignSelf: "flex-start", borderColor: colors.border, borderWidth: 1, borderRadius: 10, paddingHorizontal: 18, paddingVertical: 12, marginTop: 17 }}><Text style={{ color: colors.text, fontWeight: "600", fontSize: 12 }}>Sign out</Text></Pressable> : <View style={{ flexDirection: "row", gap: 10 }}><Pressable onPress={() => navigation.navigate("Sign in")} style={{ backgroundColor: colors.gold, borderRadius: 10, paddingHorizontal: 18, paddingVertical: 12, marginTop: 17 }}><Text style={{ color: "#111", fontWeight: "700", fontSize: 12 }}>Sign in</Text></Pressable><Pressable onPress={() => navigation.navigate("Sign up")} style={{ borderColor: colors.border, borderWidth: 1, borderRadius: 10, paddingHorizontal: 18, paddingVertical: 12, marginTop: 17 }}><Text style={{ color: colors.text, fontWeight: "600", fontSize: 12 }}>Create account</Text></Pressable></View>}
    </View>
  </Page>;
}

const navigationTheme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: colors.background, card: colors.panel, text: colors.text, border: colors.border, primary: colors.gold },
};

export default function App() {
  return <NavigationContainer theme={navigationTheme}>
    <StatusBar style="light" />
    <Tab.Navigator screenOptions={({ route }) => ({
      headerShown: false,
      tabBarStyle: { backgroundColor: colors.panel, borderTopColor: colors.border, height: 64, paddingTop: 8, paddingBottom: 7 },
      tabBarActiveTintColor: "#E8CC73",
      tabBarInactiveTintColor: "#788397",
      tabBarLabelStyle: { fontSize: 10 },
      tabBarIcon: ({ focused }) => <Text style={{ color: focused ? "#E8CC73" : "#788397", fontSize: 17 }}>{({ Home: "⌂", Explore: "⌖", Trips: "✈", Rewards: "✧", Profile: "○" } as Record<string, string>)[route.name] ?? "·"}</Text>,
    })}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Explore" component={ExploreScreen} />
      <Tab.Screen name="Trips" component={TripsScreen} />
      <Tab.Screen name="Rewards" component={RewardsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
      <Tab.Screen name="Flight Search" component={FlightSearchScreen} options={{ tabBarButton: () => null }} />
      <Tab.Screen name="Booking Flow" component={BookingFlowScreen} options={{ tabBarButton: () => null }} />
      <Tab.Screen name="Payments" component={PaymentsScreen} options={{ tabBarButton: () => null }} />
      <Tab.Screen name="Flight Tracking" component={TrackingScreen} options={{ tabBarButton: () => null }} />
      <Tab.Screen name="Sign in" component={SignInScreen} options={{ tabBarButton: () => null }} />
      <Tab.Screen name="Sign up" component={SignUpScreen} options={{ tabBarButton: () => null }} />
    </Tab.Navigator>
  </NavigationContainer>;
}
