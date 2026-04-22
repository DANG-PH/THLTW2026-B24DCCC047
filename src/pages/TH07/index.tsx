import React, { useState, useEffect, useRef } from 'react';
import {
  ConfigProvider, Layout, Menu, Typography, Card, Row, Col, Tag, Input, Pagination,
  Button, Table, Form, Modal, Select, Popconfirm, Space, Avatar,
  Divider, Badge, Statistic, Tooltip, message, Empty,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  HomeOutlined, FileTextOutlined, UserOutlined,
  TagsOutlined, SearchOutlined, EyeOutlined, CalendarOutlined,
  EditOutlined, DeleteOutlined, PlusOutlined, ArrowLeftOutlined,
  GithubOutlined, TwitterOutlined, LinkedinOutlined, LinkOutlined,
  ReadOutlined,
} from '@ant-design/icons';

const { Header, Content, Footer } = Layout;
const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TextArea } = Input;

// ─── TYPES ───────────────────────────────────────────────────────────────────

interface TagItem {
  id: string;
  name: string;
}

interface Post {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  coverImage: string;
  tags: string[];
  status: 'draft' | 'published';
  author: string;
  createdAt: string;
  views: number;
}

type PageKey = 'home' | 'post-detail' | 'about' | 'manage-posts' | 'manage-tags';

// ─── SEED DATA ────────────────────────────────────────────────────────────────

const SEED_TAGS: TagItem[] = [
  { id: 't1', name: 'React' },
  { id: 't2', name: 'TypeScript' },
  { id: 't3', name: 'Node.js' },
  { id: 't4', name: 'CSS' },
  { id: 't5', name: 'UX Design' },
  { id: 't6', name: 'Performance' },
  { id: 't7', name: 'Testing' },
  { id: 't8', name: 'DevOps' },
];

const SEED_POSTS: Post[] = [
  {
    id: 'p1', title: 'Làm chủ React Hooks trong 2024', slug: 'lam-chu-react-hooks-2024',
    summary: 'Khám phá toàn bộ sức mạnh của React Hooks từ cơ bản đến nâng cao, giúp code của bạn gọn gàng và dễ bảo trì hơn.',
    content: `## Giới thiệu\n\nReact Hooks đã thay đổi cách chúng ta viết component. Thay vì phải dùng class component phức tạp, chúng ta có thể tận dụng hết sức mạnh của functional component.\n\n## useState\n\n\`useState\` là hook cơ bản nhất, dùng để quản lý state trong functional component:\n\n\`\`\`typescript\nconst [count, setCount] = useState<number>(0);\n\`\`\`\n\n## useEffect\n\n\`useEffect\` cho phép bạn thực hiện side effects như gọi API, subscription, hay thay đổi DOM:\n\n\`\`\`typescript\nuseEffect(() => {\n  document.title = \`Count: \${count}\`;\n}, [count]);\n\`\`\`\n\n## useCallback và useMemo\n\nHai hook này giúp tối ưu performance bằng cách memoize function và giá trị tính toán.\n\n## Custom Hooks\n\nBạn có thể tạo hook riêng để tái sử dụng logic:\n\n\`\`\`typescript\nfunction useWindowSize() {\n  const [size, setSize] = useState({ width: 0, height: 0 });\n  useEffect(() => {\n    const handler = () => setSize({ width: window.innerWidth, height: window.innerHeight });\n    window.addEventListener('resize', handler);\n    return () => window.removeEventListener('resize', handler);\n  }, []);\n  return size;\n}\n\`\`\`\n\n## Kết luận\n\nReact Hooks là một công cụ mạnh mẽ. Hãy sử dụng chúng đúng cách để viết code React chất lượng cao.`,
    coverImage: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=400&fit=crop',
    tags: ['t1', 't2'], status: 'published', author: 'Phạm Hải Đăng',
    createdAt: '2024-03-15', views: 1240,
  },
  {
    id: 'p2', title: 'TypeScript: Từ Beginner đến Pro', slug: 'typescript-beginner-to-pro',
    summary: 'Hành trình học TypeScript từ những khái niệm cơ bản đến các pattern nâng cao được dùng trong production.',
    content: `## TypeScript là gì?\n\nTypeScript là superset của JavaScript, thêm vào tính năng static typing.\n\n## Tại sao dùng TypeScript?\n\n- **Type Safety**: Phát hiện lỗi ngay lúc compile\n- **IntelliSense**: IDE support tốt hơn\n- **Refactoring**: Dễ dàng hơn nhiều\n\n## Các kiểu dữ liệu cơ bản\n\n\`\`\`typescript\nlet name: string = 'John';\nlet age: number = 30;\nlet active: boolean = true;\nlet items: string[] = ['a', 'b', 'c'];\n\`\`\`\n\n## Interface vs Type\n\nCả hai đều định nghĩa shape của object, nhưng có một số điểm khác biệt quan trọng.\n\n## Generic Types\n\n\`\`\`typescript\nfunction identity<T>(arg: T): T {\n  return arg;\n}\n\`\`\`\n\n## Kết luận\n\nTypeScript mang lại nhiều lợi ích cho dự án lớn. Hãy đầu tư học nó!`,
    coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=400&fit=crop',
    tags: ['t2'], status: 'published', author: 'Phạm Hải Đăng',
    createdAt: '2024-03-10', views: 980,
  },
  {
    id: 'p3', title: 'Tối ưu Performance React App', slug: 'toi-uu-performance-react',
    summary: 'Các kỹ thuật và chiến lược để cải thiện hiệu năng ứng dụng React, từ code splitting đến lazy loading.',
    content: `## Tại sao Performance quan trọng?\n\nUX tốt = Performance tốt. Mỗi 100ms delay đều ảnh hưởng đến trải nghiệm người dùng.\n\n## Code Splitting\n\nSử dụng \`React.lazy\` và \`Suspense\`:\n\n\`\`\`typescript\nconst LazyComponent = React.lazy(() => import('./LazyComponent'));\n\`\`\`\n\n## Memoization\n\n- \`React.memo\`: Tránh re-render không cần thiết\n- \`useMemo\`: Cache giá trị tính toán nặng\n- \`useCallback\`: Cache function reference\n\n## Virtualization\n\nKhi list có hàng nghìn item, dùng virtualization:\n- react-window\n- react-virtual\n\n## Bundle Analysis\n\nDùng webpack-bundle-analyzer để xem bundle size.`,
    coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=400&fit=crop',
    tags: ['t1', 't6'], status: 'published', author: 'Phạm Hải Đăng',
    createdAt: '2024-03-05', views: 756,
  },
  {
    id: 'p4', title: 'Node.js Microservices Architecture', slug: 'nodejs-microservices',
    summary: 'Xây dựng kiến trúc microservices với Node.js, Docker và Kubernetes cho hệ thống có thể scale.',
    content: `## Microservices là gì?\n\nMicroservices là kiến trúc chia ứng dụng thành các service nhỏ, độc lập.\n\n## Ưu điểm\n\n- Scale độc lập từng service\n- Deploy riêng biệt\n- Technology agnostic\n\n## Thách thức\n\n- Distributed system complexity\n- Network latency\n- Data consistency\n\n## Triển khai với Docker\n\n\`\`\`yaml\nversion: '3'\nservices:\n  api:\n    build: ./api\n    ports:\n      - "3000:3000"\n  db:\n    image: postgres:14\n\`\`\``,
    coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&h=400&fit=crop',
    tags: ['t3', 't8'], status: 'published', author: 'Phạm Hải Đăng',
    createdAt: '2024-02-28', views: 634,
  },
  {
    id: 'p5', title: 'CSS Grid & Flexbox: Khi nào dùng cái nào?', slug: 'css-grid-vs-flexbox',
    summary: 'So sánh chi tiết CSS Grid và Flexbox, giúp bạn chọn đúng công cụ cho từng tình huống layout.',
    content: `## Flexbox\n\nFlexbox là one-dimensional layout system, tốt cho:\n- Navigation bars\n- Card rows\n- Centering elements\n\n## Grid\n\nGrid là two-dimensional, tốt cho:\n- Page layouts\n- Complex grids\n- Magazine-style layouts\n\n## Khi nào dùng cái nào?\n\n**Dùng Flexbox** khi layout chạy theo một chiều.\n**Dùng Grid** khi cần kiểm soát cả hàng và cột.\n\n## Kết hợp cả hai\n\nTrong thực tế, bạn thường kết hợp cả hai để có layout tốt nhất.`,
    coverImage: 'https://images.unsplash.com/photo-1547658719-da2b51169166?w=800&h=400&fit=crop',
    tags: ['t4', 't5'], status: 'published', author: 'Phạm Hải Đăng',
    createdAt: '2024-02-20', views: 1102,
  },
  {
    id: 'p6', title: 'Testing React với Jest và Testing Library', slug: 'testing-react-jest',
    summary: 'Hướng dẫn toàn diện về unit testing và integration testing trong React với Jest và React Testing Library.',
    content: `## Tại sao phải test?\n\nTest giúp:\n- Đảm bảo code hoạt động đúng\n- Tránh regression bugs\n- Document behavior\n\n## Unit Test với Jest\n\n\`\`\`typescript\ntest('adds 1 + 2 to equal 3', () => {\n  expect(1 + 2).toBe(3);\n});\n\`\`\`\n\n## React Testing Library\n\n\`\`\`typescript\nrender(<Button onClick={fn}>Click me</Button>);\nfireEvent.click(screen.getByText('Click me'));\nexpect(fn).toHaveBeenCalled();\n\`\`\`\n\n## Coverage\n\nHướng đến 80%+ coverage nhưng đừng test for the sake of testing.`,
    coverImage: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800&h=400&fit=crop',
    tags: ['t7', 't1'], status: 'published', author: 'Phạm Hải Đăng',
    createdAt: '2024-02-15', views: 521,
  },
  {
    id: 'p7', title: 'CI/CD Pipeline với GitHub Actions', slug: 'cicd-github-actions',
    summary: 'Thiết lập pipeline CI/CD hoàn chỉnh với GitHub Actions để tự động hóa build, test và deploy.',
    content: `## CI/CD là gì?\n\nContinuous Integration/Continuous Deployment là practice tự động hóa quy trình phát triển.\n\n## GitHub Actions\n\n\`\`\`yaml\nname: CI\non: [push]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v3\n      - run: npm install\n      - run: npm test\n\`\`\`\n\n## Deploy tự động\n\nKết hợp với Vercel, AWS, hay bất kỳ cloud provider nào.`,
    coverImage: 'https://images.unsplash.com/photo-1518432031352-d6fc5c10da5a?w=800&h=400&fit=crop',
    tags: ['t8'], status: 'published', author: 'Phạm Hải Đăng',
    createdAt: '2024-02-10', views: 445,
  },
  {
    id: 'p8', title: 'UX Design Principles cho Developer', slug: 'ux-design-principles',
    summary: 'Những nguyên tắc UX cơ bản mà mọi developer nên biết để xây dựng sản phẩm tốt hơn.',
    content: `## Tại sao Developer cần biết UX?\n\nCode tốt + UX tốt = Sản phẩm thành công.\n\n## Nguyên tắc cơ bản\n\n### 1. Hick's Law\nCàng nhiều lựa chọn, người dùng càng mất thời gian quyết định.\n\n### 2. Fitts's Law\nTarget càng lớn và càng gần, càng dễ click.\n\n### 3. Gestalt Principles\n- Proximity: Các element gần nhau được coi là có liên quan\n- Similarity: Các element giống nhau được nhóm lại\n\n## Typography trong UX\n\nTypography ảnh hưởng lớn đến readability và emotion.`,
    coverImage: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=400&fit=crop',
    tags: ['t5'], status: 'draft', author: 'Phạm Hải Đăng',
    createdAt: '2024-02-05', views: 0,
  },
  {
    id: 'p9', title: 'Xây dựng Design System từ đầu', slug: 'xay-dung-design-system',
    summary: 'Hướng dẫn từng bước xây dựng design system nhất quán cho team, từ token đến component library.',
    content: `## Design System là gì?\n\nDesign system là bộ quy tắc, component và pattern nhất quán cho toàn bộ sản phẩm.\n\n## Design Tokens\n\nToken là các giá trị cơ bản như màu sắc, spacing, typography:\n\n\`\`\`css\n:root {\n  --color-primary: #ff4d4f;\n  --spacing-md: 16px;\n  --font-size-lg: 18px;\n}\n\`\`\`\n\n## Component Library\n\nXây dựng atomic components từ dưới lên:\n- Atoms: Button, Input, Icon\n- Molecules: Form Field, Card\n- Organisms: Header, Sidebar`,
    coverImage: 'https://images.unsplash.com/photo-1609921212029-bb5a28e60960?w=800&h=400&fit=crop',
    tags: ['t5', 't4'], status: 'published', author: 'Phạm Hải Đăng',
    createdAt: '2024-01-30', views: 389,
  },
  {
    id: 'p10', title: 'State Management: Redux vs Zustand vs Jotai', slug: 'state-management-compare',
    summary: 'So sánh toàn diện các giải pháp state management phổ biến, giúp bạn chọn đúng tool cho dự án.',
    content: `## Vấn đề với State\n\nKhi ứng dụng lớn lên, quản lý state trở nên phức tạp.\n\n## Redux\n\nPros: Mature, great devtools, predictable\nCons: Boilerplate nhiều, phức tạp\n\n## Zustand\n\nPros: Simple API, ít boilerplate\nCons: Ít tính năng hơn Redux\n\n## Jotai\n\nPros: Atomic approach, React-like\nCons: Ecosystem còn nhỏ\n\n## Kết luận\n\nDự án nhỏ-vừa: Zustand\nDự án lớn: Redux Toolkit\nFine-grained reactivity: Jotai`,
    coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop',
    tags: ['t1', 't2'], status: 'published', author: 'Phạm Hải Đăng',
    createdAt: '2024-01-25', views: 812,
  },
];

// ─── MARKDOWN RENDERER ────────────────────────────────────────────────────────

function renderMarkdown(md: string): string {
  return md
    .replace(/```[\w]*\n([\s\S]*?)```/g, '<pre style="background:#f5f5f5;border:1px solid #d9d9d9;padding:16px;border-radius:6px;overflow-x:auto;margin:16px 0;font-size:13px;line-height:1.6"><code>$1</code></pre>')
    .replace(/^### (.+)$/gm, '<h3 style="margin:20px 0 8px;font-size:16px;font-weight:600">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 style="margin:24px 0 12px;font-size:20px;font-weight:700;border-bottom:1px solid #f0f0f0;padding-bottom:8px">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 style="margin:32px 0 16px;font-size:26px;font-weight:800">$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code style="background:#fff1f0;color:#cf1322;padding:2px 6px;border-radius:4px;font-family:monospace;font-size:13px">$1</code>')
    .replace(/^- (.+)$/gm, '<li style="margin:4px 0">$1</li>')
    .replace(/(<li[^>]*>[\s\S]*?<\/li>\n?)+/g, (m: string) => `<ul style="padding-left:24px;margin:8px 0">${m}</ul>`)
    .replace(/\n\n/g, '<br/><br/>')
    .replace(/\n/g, '<br/>');
}

// ─── TAG COLOR HELPER ─────────────────────────────────────────────────────────

const TAG_COLORS = ['red', 'volcano', 'orange', 'gold', 'green', 'cyan', 'blue', 'geekblue', 'purple', 'magenta'] as const;

function getTagColor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return TAG_COLORS[Math.abs(h) % TAG_COLORS.length];
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

export default function App(): React.ReactElement {
  const [page, setPage] = useState<PageKey>('home');
  const [posts, setPosts] = useState<Post[]>(SEED_POSTS);
  const [tags, setTags] = useState<TagItem[]>(SEED_TAGS);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [currentPageNum, setCurrentPageNum] = useState<number>(1);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const PAGE_SIZE = 9;

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPageNum(1);
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [searchQuery]);

  const navigate = (p: PageKey, post?: Post): void => {
    setPage(p);
    if (post) {
      setSelectedPost(post);
      setPosts(prev => prev.map(pp => pp.id === post.id ? { ...pp, views: pp.views + 1 } : pp));
    }
    window.scrollTo(0, 0);
  };

  const publishedPosts = posts.filter(p => p.status === 'published');

  const filteredPosts = publishedPosts.filter(p => {
    const matchSearch = !debouncedSearch
      || p.title.toLowerCase().includes(debouncedSearch.toLowerCase())
      || p.summary.toLowerCase().includes(debouncedSearch.toLowerCase());
    const matchTag = !selectedTag || p.tags.includes(selectedTag);
    return matchSearch && matchTag;
  });

  const pagedPosts = filteredPosts.slice((currentPageNum - 1) * PAGE_SIZE, currentPageNum * PAGE_SIZE);

  const getTagName = (id: string): string => tags.find(t => t.id === id)?.name ?? id;

  const currentPost = selectedPost ? posts.find(p => p.id === selectedPost.id) : undefined;

  return (
    <ConfigProvider>
      <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
        {/* HEADER */}
        <Header style={{ background: '#fff', borderBottom: '1px solid #f0f0f0', padding: '0 24px', display: 'flex', alignItems: 'center', position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <div
            style={{ display: 'flex', alignItems: 'center', gap: 8, marginRight: 40, cursor: 'pointer' }}
            onClick={() => navigate('home')}
          >
            <ReadOutlined style={{ color: '#ff4d4f', fontSize: 22 }} />
            <Text strong style={{ fontSize: 18, color: '#ff4d4f' }}>DevBlog</Text>
          </div>
          <Menu
            mode="horizontal"
            selectedKeys={[page]}
            style={{ flex: 1, border: 'none', lineHeight: '62px' }}
            onClick={({ key }) => navigate(key as PageKey)}
          >
            <Menu.Item key="home" icon={<HomeOutlined />}>Trang chủ</Menu.Item>
            <Menu.Item key="about" icon={<UserOutlined />}>Giới thiệu</Menu.Item>
            <Menu.Item key="manage-posts" icon={<FileTextOutlined />}>Quản lý bài viết</Menu.Item>
            <Menu.Item key="manage-tags" icon={<TagsOutlined />}>Quản lý thẻ</Menu.Item>
          </Menu>
        </Header>

        <Content style={{ padding: '0 0 48px' }}>
          {page === 'home' && (
            <HomePage
              posts={pagedPosts}
              allPosts={filteredPosts}
              tags={tags}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              selectedTag={selectedTag}
              setSelectedTag={(t: string) => { setSelectedTag(t); setCurrentPageNum(1); }}
              currentPage={currentPageNum}
              setCurrentPage={setCurrentPageNum}
              pageSize={PAGE_SIZE}
              navigate={navigate}
              getTagName={getTagName}
            />
          )}
          {page === 'post-detail' && currentPost && (
            <PostDetailPage
              post={currentPost}
              posts={posts}
              navigate={navigate}
              getTagName={getTagName}
            />
          )}
          {page === 'about' && <AboutPage />}
          {page === 'manage-posts' && (
            <ManagePostsPage
              posts={posts}
              setPosts={setPosts}
              tags={tags}
              getTagName={getTagName}
            />
          )}
          {page === 'manage-tags' && (
            <ManageTagsPage tags={tags} setTags={setTags} posts={posts} />
          )}
        </Content>

        <Footer style={{ textAlign: 'center', background: '#fff', borderTop: '1px solid #f0f0f0', padding: '16px 24px' }}>
          <Text type="secondary" style={{ fontSize: 13 }}>
            DevBlog — Xây dựng bằng React & Ant Design · © 2024 Phạm Hải Đăng
          </Text>
        </Footer>
      </Layout>
    </ConfigProvider>
  );
}

// ─── HOME PAGE ────────────────────────────────────────────────────────────────

interface HomePageProps {
  posts: Post[];
  allPosts: Post[];
  tags: TagItem[];
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  selectedTag: string;
  setSelectedTag: (v: string) => void;
  currentPage: number;
  setCurrentPage: (n: number) => void;
  pageSize: number;
  navigate: (p: PageKey, post?: Post) => void;
  getTagName: (id: string) => string;
}

function HomePage({
  posts, allPosts, tags, searchQuery, setSearchQuery,
  selectedTag, setSelectedTag, currentPage, setCurrentPage,
  pageSize, navigate, getTagName,
}: HomePageProps): React.ReactElement {
  return (
    <>
      <div style={{ background: '#fff', borderBottom: '1px solid #f0f0f0', padding: '32px 24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Title level={2} style={{ margin: '0 0 4px', color: '#ff4d4f' }}>
            <ReadOutlined style={{ marginRight: 8 }} />Khám phá kiến thức
          </Title>
          <Text type="secondary" style={{ display: 'block', marginBottom: 20 }}>
            Chia sẻ kinh nghiệm thực tiễn về lập trình và thiết kế
          </Text>
          <Input
            placeholder="Tìm kiếm bài viết..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ maxWidth: 480 }}
            size="large"
            allowClear
            prefix={<SearchOutlined style={{ color: '#bbb' }} />}
          />
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 24px 0' }}>
        <div style={{ marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <Text type="secondary" style={{ fontSize: 13 }}>Lọc theo thẻ:</Text>
          <Tag
            color={!selectedTag ? 'red' : 'default'}
            onClick={() => setSelectedTag('')}
            style={{ cursor: 'pointer', borderRadius: 20, padding: '2px 12px' }}
          >
            Tất cả
          </Tag>
          {tags.map(tag => (
            <Tag
              key={tag.id}
              color={selectedTag === tag.id ? getTagColor(tag.name) : 'default'}
              onClick={() => setSelectedTag(tag.id)}
              style={{ cursor: 'pointer', borderRadius: 20, padding: '2px 12px' }}
            >
              {tag.name}
            </Tag>
          ))}
        </div>
        <Text type="secondary" style={{ fontSize: 13, display: 'block', marginBottom: 16 }}>
          Hiển thị {allPosts.length} bài viết
        </Text>

        {posts.length === 0 ? (
          <Empty description="Không tìm thấy bài viết nào" style={{ margin: '60px 0' }} />
        ) : (
          <Row gutter={[16, 16]}>
            {posts.map(post => (
              <Col key={post.id} xs={24} sm={12} lg={8}>
                <Card
                  hoverable
                  cover={
                    <img
                      alt={post.title}
                      src={post.coverImage}
                      style={{ height: 180, objectFit: 'cover' }}
                    />
                  }
                  onClick={() => navigate('post-detail', post)}
                  style={{ borderRadius: 8, overflow: 'hidden' }}
                  bodyStyle={{ padding: 16 }}
                >
                  <div style={{ marginBottom: 8 }}>
                    {post.tags.slice(0, 2).map(tid => (
                      <Tag key={tid} color={getTagColor(getTagName(tid))} style={{ borderRadius: 4, fontSize: 11 }}>
                        {getTagName(tid)}
                      </Tag>
                    ))}
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 15, lineHeight: 1.4, margin: '6px 0', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', color: 'rgba(0,0,0,0.85)' }}>
                    {post.title}
                  </div>
                  <div style={{ fontSize: 13, color: 'rgba(0,0,0,0.45)', marginBottom: 12, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {post.summary}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f0f0f0', paddingTop: 10 }}>
                    <Space size={4}>
                      <Avatar size={22} style={{ background: '#ff4d4f', fontSize: 11 }}>{post.author[0]}</Avatar>
                      <Text style={{ fontSize: 12, color: '#666' }}>{post.author}</Text>
                    </Space>
                    <Space size={10}>
                      <Text style={{ fontSize: 12, color: '#999' }}><CalendarOutlined /> {post.createdAt}</Text>
                      <Text style={{ fontSize: 12, color: '#999' }}><EyeOutlined /> {post.views}</Text>
                    </Space>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        )}

        {allPosts.length > pageSize && (
          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <Pagination
              current={currentPage}
              pageSize={pageSize}
              total={allPosts.length}
              onChange={setCurrentPage}
              showSizeChanger={false}
            />
          </div>
        )}
      </div>
    </>
  );
}

// ─── POST DETAIL PAGE ─────────────────────────────────────────────────────────

interface PostDetailPageProps {
  post: Post;
  posts: Post[];
  navigate: (p: PageKey, post?: Post) => void;
  getTagName: (id: string) => string;
}

function PostDetailPage({ post, posts, navigate, getTagName }: PostDetailPageProps): React.ReactElement {
  const related = posts
    .filter(p => p.id !== post.id && p.status === 'published' && p.tags.some(t => post.tags.includes(t)))
    .slice(0, 3);

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 24px 0' }}>
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('home')}
        style={{ marginBottom: 20 }}
      >
        Quay lại
      </Button>

      <Row gutter={24}>
        <Col xs={24} lg={17}>
          <Card style={{ borderRadius: 8, marginBottom: 24 }} bodyStyle={{ padding: 24 }}>
            <div style={{ marginBottom: 16 }}>
              {post.tags.map(tid => (
                <Tag key={tid} color={getTagColor(getTagName(tid))} style={{ borderRadius: 20 }}>
                  {getTagName(tid)}
                </Tag>
              ))}
            </div>
            <Title level={2} style={{ margin: '8px 0 16px' }}>{post.title}</Title>
            <Space size={20} style={{ marginBottom: 20 }}>
              <Space size={8}>
                <Avatar style={{ background: '#ff4d4f' }}>{post.author[0]}</Avatar>
                <Text strong>{post.author}</Text>
              </Space>
              <Text type="secondary"><CalendarOutlined /> {post.createdAt}</Text>
              <Text type="secondary"><EyeOutlined /> {post.views} lượt xem</Text>
            </Space>
            <Divider style={{ margin: '0 0 20px' }} />
            <img
              src={post.coverImage}
              alt={post.title}
              style={{ width: '100%', borderRadius: 6, marginBottom: 24, maxHeight: 360, objectFit: 'cover' }}
            />
            <div
              style={{ fontSize: 15, lineHeight: 1.8, color: '#374151' }}
              dangerouslySetInnerHTML={{ __html: renderMarkdown(post.content) }}
            />
          </Card>

          {related.length > 0 && (
            <div>
              <Title level={5} style={{ marginBottom: 16 }}>Bài viết liên quan</Title>
              <Row gutter={[16, 16]}>
                {related.map(rp => (
                  <Col key={rp.id} xs={24} sm={8}>
                    <Card
                      hoverable
                      size="small"
                      cover={<img src={rp.coverImage} alt={rp.title} style={{ height: 110, objectFit: 'cover' }} />}
                      onClick={() => navigate('post-detail', rp)}
                      style={{ borderRadius: 8, overflow: 'hidden' }}
                    >
                      <div style={{ fontWeight: 600, fontSize: 13, lineHeight: 1.4, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                        {rp.title}
                      </div>
                      <Text type="secondary" style={{ fontSize: 12 }}><EyeOutlined /> {rp.views}</Text>
                    </Card>
                  </Col>
                ))}
              </Row>
            </div>
          )}
        </Col>

        <Col xs={24} lg={7}>
          <Card style={{ borderRadius: 8, position: 'sticky', top: 80 }} bodyStyle={{ padding: 20 }}>
            <Title level={5} style={{ marginBottom: 16 }}>Thông tin bài viết</Title>
            <Space direction="vertical" size={12} style={{ width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Avatar size={48} style={{ background: '#ff4d4f', flexShrink: 0 }}>
                  {post.author[0]}
                </Avatar>
                <div>
                  <Text strong style={{ display: 'block' }}>{post.author}</Text>
                  <Text type="secondary" style={{ fontSize: 12 }}>Tác giả</Text>
                </div>
              </div>
              <Divider style={{ margin: '4px 0' }} />
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>Ngày đăng</Text>
                <br /><Text>{post.createdAt}</Text>
              </div>
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>Lượt xem</Text>
                <br /><Text>{post.views}</Text>
              </div>
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>Thẻ</Text>
                <div style={{ marginTop: 6 }}>
                  {post.tags.map(tid => (
                    <Tag key={tid} color={getTagColor(getTagName(tid))} style={{ borderRadius: 20, marginBottom: 4 }}>
                      {getTagName(tid)}
                    </Tag>
                  ))}
                </div>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

// ─── ABOUT PAGE ───────────────────────────────────────────────────────────────

interface SocialLink {
  icon: React.ReactNode;
  label: string;
}

interface Experience {
  role: string;
  company: string;
  period: string;
  desc: string;
}

function AboutPage(): React.ReactElement {
  const skills: string[] = ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'AWS', 'GraphQL', 'Redis', 'Next.js', 'Figma', 'CSS/Tailwind', 'Jest'];

  const socials: SocialLink[] = [
    { icon: <GithubOutlined />, label: 'GitHub' },
    { icon: <TwitterOutlined />, label: 'Twitter' },
    { icon: <LinkedinOutlined />, label: 'LinkedIn' },
    { icon: <LinkOutlined />, label: 'Website' },
  ];

  const experiences: Experience[] = [
    { role: 'Senior Frontend Developer', company: 'TechCorp Vietnam', period: '2022 – nay', desc: 'Xây dựng dashboard analytics với React, TypeScript và WebSocket.' },
    { role: 'Full-stack Developer', company: 'StartupXYZ', period: '2020 – 2022', desc: 'Phát triển REST API với Node.js và giao diện React cho SaaS platform.' },
    { role: 'Junior Developer', company: 'Agency ABC', period: '2018 – 2020', desc: 'Phát triển website và ứng dụng web cho khách hàng đa dạng.' },
  ];

  const stats: { label: string; value: string }[] = [
    { label: 'Bài viết', value: '50+' },
    { label: 'Lượt xem', value: '12K' },
    { label: 'Năm KN', value: '6+' },
  ];

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
      <Row gutter={[24, 24]} justify="center">
        <Col xs={24} md={7}>
          <Card style={{ textAlign: 'center', borderRadius: 8 }} bodyStyle={{ padding: '32px 24px' }}>
            <Avatar
              size={100}
              src="https://avatarfiles.alphacoders.com/110/110487.png"
              style={{ border: '3px solid #ff4d4f', marginBottom: 16 }}
            />
            <Title level={4} style={{ margin: '0 0 4px' }}>Phạm Hải Đăng</Title>
            <Text type="secondary" style={{ fontSize: 13 }}>Full-stack Developer & Tech Writer</Text>
            <Divider />
            <Space size={12} style={{ justifyContent: 'center', width: '100%' }}>
              {socials.map(s => (
                <Tooltip key={s.label} title={s.label}>
                  <Button shape="circle" icon={s.icon} />
                </Tooltip>
              ))}
            </Space>
            <Divider />
            <Row gutter={8}>
              {stats.map(s => (
                <Col key={s.label} span={8}>
                  <Statistic
                    title={<span style={{ fontSize: 11 }}>{s.label}</span>}
                    value={s.value}
                    valueStyle={{ fontSize: 18, fontWeight: 700, color: '#ff4d4f' }}
                  />
                </Col>
              ))}
            </Row>
          </Card>
        </Col>

        <Col xs={24} md={17}>
          <Card style={{ marginBottom: 16, borderRadius: 8 }}>
            <Title level={4}>👋 Về tôi</Title>
            <Paragraph style={{ fontSize: 14, lineHeight: 1.8, color: '#555', marginBottom: 8 }}>
              Xin chào! Tôi là Phạm Hải Đăng, một Full-stack Developer với hơn 6 năm kinh nghiệm xây dựng các ứng dụng web hiện đại.
              Tôi đam mê tạo ra những sản phẩm không chỉ hoạt động tốt về mặt kỹ thuật mà còn mang lại trải nghiệm người dùng tuyệt vời.
            </Paragraph>
            <Paragraph style={{ fontSize: 14, lineHeight: 1.8, color: '#555', marginBottom: 0 }}>
              Blog này là nơi tôi chia sẻ những kiến thức và kinh nghiệm tích lũy được trong quá trình làm việc thực tế.
            </Paragraph>
          </Card>

          <Card style={{ borderRadius: 8 }}>
            <Title level={4}>🛠 Kỹ năng</Title>
            <div style={{ marginBottom: 16 }}>
              {skills.map(skill => (
                <Tag key={skill} color="red" style={{ margin: '4px', borderRadius: 20, padding: '2px 12px' }}>
                  {skill}
                </Tag>
              ))}
            </div>
            <Divider />
            <Title level={5}>Kinh nghiệm làm việc</Title>
            {experiences.map((exp, i) => (
              <div key={i} style={{ padding: '12px 0', borderBottom: i < 2 ? '1px solid #f0f0f0' : 'none' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <Text strong>{exp.role}</Text>
                    <Text type="secondary" style={{ display: 'block', fontSize: 13 }}>{exp.company}</Text>
                    <Text type="secondary" style={{ fontSize: 13 }}>{exp.desc}</Text>
                  </div>
                  <Tag color="red" style={{ borderRadius: 20, whiteSpace: 'nowrap', marginLeft: 8 }}>{exp.period}</Tag>
                </div>
              </div>
            ))}
          </Card>
        </Col>
      </Row>
    </div>
  );
}

// ─── MANAGE POSTS PAGE ────────────────────────────────────────────────────────

interface ManagePostsPageProps {
  posts: Post[];
  setPosts: React.Dispatch<React.SetStateAction<Post[]>>;
  tags: TagItem[];
  getTagName: (id: string) => string;
}

function ManagePostsPage({ posts, setPosts, tags, getTagName }: ManagePostsPageProps): React.ReactElement {
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [form] = Form.useForm();

  const filtered = posts.filter(p => {
    const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const openCreate = (): void => {
    setEditingPost(null);
    form.resetFields();
    form.setFieldsValue({ status: 'draft' });
    setModalVisible(true);
  };

  const openEdit = (post: Post): void => {
    setEditingPost(post);
    form.setFieldsValue({ ...post });
    setModalVisible(true);
  };

  const handleDelete = (id: string): void => {
    setPosts(prev => prev.filter(p => p.id !== id));
    void message.success('Đã xóa bài viết');
  };

  const handleSubmit = async (): Promise<void> => {
    const values = await form.validateFields() as Partial<Post>;
    if (editingPost) {
      setPosts(prev => prev.map(p => p.id === editingPost.id ? { ...p, ...values } : p));
      void message.success('Đã cập nhật bài viết');
    } else {
      const newPost: Post = {
        id: `p${Date.now()}`,
        views: 0,
        author: 'Phạm Hải Đăng',
        createdAt: new Date().toISOString().slice(0, 10),
        summary: ((values.content ?? '').replace(/[#*`]/g, '').slice(0, 120)) + '...',
        coverImage: values.coverImage ?? 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&h=400&fit=crop',
        title: values.title ?? '',
        slug: values.slug ?? '',
        content: values.content ?? '',
        tags: values.tags ?? [],
        status: (values.status as Post['status']) ?? 'draft',
      };
      setPosts(prev => [newPost, ...prev]);
      void message.success('Đã thêm bài viết mới');
    }
    setModalVisible(false);
  };

  const columns: ColumnsType<Post> = [
    {
      title: 'Tiêu đề', dataIndex: 'title', key: 'title', ellipsis: true,
      render: (text: string) => <Text strong>{text}</Text>,
    },
    {
      title: 'Trạng thái', dataIndex: 'status', key: 'status', width: 130,
      render: (s: string) => s === 'published'
        ? <Badge status="success" text="Đã đăng" />
        : <Badge status="warning" text="Nháp" />,
    },
    {
      title: 'Thẻ', dataIndex: 'tags', key: 'tags', width: 200,
      render: (tids: string[]) => (
        <>
          {(tids ?? []).slice(0, 2).map(tid => (
            <Tag key={tid} color={getTagColor(getTagName(tid))} style={{ borderRadius: 20, fontSize: 11 }}>
              {getTagName(tid)}
            </Tag>
          ))}
          {(tids ?? []).length > 2 && <Tag>+{tids.length - 2}</Tag>}
        </>
      ),
    },
    {
      title: 'Lượt xem', dataIndex: 'views', key: 'views', width: 100, align: 'right',
      render: (v: number) => <Text><EyeOutlined /> {v}</Text>,
    },
    {
      title: 'Ngày tạo', dataIndex: 'createdAt', key: 'createdAt', width: 120,
      render: (d: string) => <Text type="secondary">{d}</Text>,
    },
    {
      title: 'Hành động', key: 'action', width: 110, align: 'center',
      render: (_: unknown, record: Post) => (
        <Space>
          <Tooltip title="Sửa">
            <Button type="text" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          </Tooltip>
          <Popconfirm title="Xóa bài viết này?" okText="Xóa" cancelText="Hủy" onConfirm={() => handleDelete(record.id)}>
            <Tooltip title="Xóa">
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px' }}>
      <Card style={{ marginBottom: 16, borderRadius: 8 }} bodyStyle={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <Title level={4} style={{ margin: 0 }}><FileTextOutlined style={{ marginRight: 8 }} />Quản lý bài viết</Title>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            Thêm bài viết
          </Button>
        </div>
        <Space wrap>
          <Input
            placeholder="Tìm kiếm theo tiêu đề..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: 280 }}
            allowClear
            prefix={<SearchOutlined style={{ color: '#bbb' }} />}
          />
          <Select value={statusFilter} onChange={(v: string) => setStatusFilter(v)} style={{ width: 180 }}>
            <Option value="all">Tất cả trạng thái</Option>
            <Option value="published">Đã đăng</Option>
            <Option value="draft">Nháp</Option>
          </Select>
          <Text type="secondary" style={{ fontSize: 13 }}>Tổng: {filtered.length} bài</Text>
        </Space>
      </Card>

      <Card style={{ borderRadius: 8 }}>
        <Table<Post>
          dataSource={filtered}
          columns={columns}
          rowKey="id"
          pagination={{ pageSize: 10, showSizeChanger: false }}
          locale={{ emptyText: <Empty description="Không có bài viết nào" /> }}
          scroll={{ x: 700 }}
          size="middle"
        />
      </Card>

      <Modal
        title={editingPost ? 'Sửa bài viết' : 'Thêm bài viết mới'}
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => { void handleSubmit(); }}
        okText={editingPost ? 'Cập nhật' : 'Thêm'}
        cancelText="Hủy"
        width={700}
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={16}>
              <Form.Item name="title" label="Tiêu đề" rules={[{ required: true, message: 'Nhập tiêu đề' }]}>
                <Input placeholder="Tiêu đề bài viết..." />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="slug" label="Slug" rules={[{ required: true, message: 'Nhập slug' }]}>
                <Input placeholder="ten-bai-viet" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="coverImage" label="Ảnh đại diện (URL)">
            <Input placeholder="https://..." />
          </Form.Item>
          <Form.Item name="content" label="Nội dung (Markdown)" rules={[{ required: true, message: 'Nhập nội dung' }]}>
            <TextArea rows={8} placeholder="Viết nội dung bài viết bằng Markdown..." style={{ fontFamily: 'monospace', fontSize: 13 }} />
          </Form.Item>
          <Row gutter={16}>
            <Col span={16}>
              <Form.Item name="tags" label="Thẻ">
                <Select mode="multiple" placeholder="Chọn thẻ..." optionFilterProp="children">
                  {tags.map(t => <Option key={t.id} value={t.id}>{t.name}</Option>)}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="status" label="Trạng thái" rules={[{ required: true, message: 'Chọn trạng thái' }]}>
                <Select>
                  <Option value="published">Đăng ngay</Option>
                  <Option value="draft">Lưu nháp</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
}

// ─── MANAGE TAGS PAGE ─────────────────────────────────────────────────────────

interface ManageTagsPageProps {
  tags: TagItem[];
  setTags: React.Dispatch<React.SetStateAction<TagItem[]>>;
  posts: Post[];
}

function ManageTagsPage({ tags, setTags, posts }: ManageTagsPageProps): React.ReactElement {
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [editingTag, setEditingTag] = useState<TagItem | null>(null);
  const [form] = Form.useForm();

  const getPostCount = (tagId: string): number => posts.filter(p => p.tags.includes(tagId)).length;

  const openCreate = (): void => {
    setEditingTag(null);
    form.resetFields();
    setModalVisible(true);
  };

  const openEdit = (tag: TagItem): void => {
    setEditingTag(tag);
    form.setFieldsValue({ name: tag.name });
    setModalVisible(true);
  };

  const handleDelete = (id: string): void => {
    const count = getPostCount(id);
    if (count > 0) {
      void message.warning(`Thẻ này đang được dùng bởi ${count} bài viết`);
      return;
    }
    setTags(prev => prev.filter(t => t.id !== id));
    void message.success('Đã xóa thẻ');
  };

  const handleSubmit = async (): Promise<void> => {
    const values = await form.validateFields() as { name: string };
    if (editingTag) {
      setTags(prev => prev.map(t => t.id === editingTag.id ? { ...t, name: values.name } : t));
      void message.success('Đã cập nhật thẻ');
    } else {
      setTags(prev => [...prev, { id: `t${Date.now()}`, name: values.name }]);
      void message.success('Đã thêm thẻ mới');
    }
    setModalVisible(false);
  };

  const columns: ColumnsType<TagItem> = [
    {
      title: 'Tên thẻ', dataIndex: 'name', key: 'name',
      render: (name: string) => (
        <Tag color={getTagColor(name)} style={{ borderRadius: 20, padding: '2px 12px', fontSize: 13 }}>
          {name}
        </Tag>
      ),
    },
    {
      title: 'Số bài viết', key: 'count', width: 150, align: 'center',
      render: (_: unknown, record: TagItem) => {
        const count = getPostCount(record.id);
        return <Badge count={count} showZero style={{ backgroundColor: count > 0 ? '#ff4d4f' : '#d9d9d9' }} />;
      },
    },
    {
      title: 'Hành động', key: 'action', width: 120, align: 'center',
      render: (_: unknown, record: TagItem) => (
        <Space>
          <Tooltip title="Sửa">
            <Button type="text" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          </Tooltip>
          <Popconfirm
            title={`Xóa thẻ "${record.name}"?`}
            okText="Xóa"
            cancelText="Hủy"
            onConfirm={() => handleDelete(record.id)}
          >
            <Tooltip title="Xóa">
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const statCards: { label: string; value: number; color: string }[] = [
    { label: 'Tổng thẻ', value: tags.length, color: '#ff4d4f' },
    { label: 'Đang sử dụng', value: tags.filter(t => getPostCount(t.id) > 0).length, color: '#52c41a' },
    { label: 'Chưa dùng', value: tags.filter(t => getPostCount(t.id) === 0).length, color: '#faad14' },
  ];

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px' }}>
      <Card style={{ marginBottom: 16, borderRadius: 8 }} bodyStyle={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={4} style={{ margin: 0 }}><TagsOutlined style={{ marginRight: 8 }} />Quản lý thẻ</Title>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            Thêm thẻ
          </Button>
        </div>
      </Card>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        {statCards.map(s => (
          <Col key={s.label} xs={8}>
            <Card style={{ borderRadius: 8, textAlign: 'center' }} bodyStyle={{ padding: '16px 12px' }}>
              <Statistic title={s.label} value={s.value} valueStyle={{ color: s.color, fontWeight: 700 }} />
            </Card>
          </Col>
        ))}
      </Row>

      <Card style={{ borderRadius: 8 }}>
        <Table<TagItem>
          dataSource={tags}
          columns={columns}
          rowKey="id"
          pagination={false}
          locale={{ emptyText: <Empty description="Chưa có thẻ nào" /> }}
          size="middle"
        />
      </Card>

      <Modal
        title={editingTag ? 'Sửa thẻ' : 'Thêm thẻ mới'}
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => { void handleSubmit(); }}
        okText={editingTag ? 'Cập nhật' : 'Thêm'}
        cancelText="Hủy"
        width={400}
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="name"
            label="Tên thẻ"
            rules={[
              { required: true, message: 'Nhập tên thẻ' },
              { min: 2, message: 'Tên thẻ ít nhất 2 ký tự' },
            ]}
          >
            <Input placeholder="Ví dụ: React, TypeScript..." size="large" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}